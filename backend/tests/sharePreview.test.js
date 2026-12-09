import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import express from "express";
import sharp from "sharp";
import Activity from "../models/activitiesModel.js";
import Game from "../models/gamesModel.js";
import Lesson from "../models/lessonModel.js";
import { createSharePreviewRouter } from "../routes/sharePreviewRoutes.js";
import { createUploadRouter } from "../routes/uploadRoutes.js";
import { saveUploadedImage } from "../services/imageUploads.js";

test("shared content advertises a public JPEG without exposing the protected record", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "the-way-share-preview-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await sharp({ create: { width: 800, height: 140, channels: 4, background: "#ff000080" } }).webp().toBuffer();
  const { url } = await saveUploadedImage(source, "image/webp", directory);
  const id = "a".repeat(24);
  const origin = "https://way.example.org";
  const pages = [["lessons", Lesson], ["games", Game], ["activities", Activity]];
  for (const [, model] of pages) {
    t.mock.method(model, "findById", (recordId) => ({
      select(fields) {
        assert.equal(fields, "image");
        return this;
      },
      maxTimeMS() { return this; },
      async lean() {
        if (recordId === id) return { image: url, name: "Protected name", body: "Protected body" };
        if (recordId === "b".repeat(24)) return { image: 'https://images.example.org/photo.jpg?a=1&b="<!--#' };
        if (recordId === "c".repeat(24)) return { image: "javascript:alert(1)" };
        return null;
      },
    }));
  }
  const app = express();
  app.use("/_share-preview", createSharePreviewRouter({ origin }));
  app.use("/api/uploads", createUploadRouter({ directory }));
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;
  const imagePath = url.replace("/uploads/", "/api/uploads/share/v1/").replace(/\.webp$/, ".jpg");

  for (const [page] of pages) {
    const response = await fetch(`${base}/_share-preview/${page}/${id}?tracking=ignored`, {
      headers: { Host: "untrusted.example.org" },
    });
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(`<meta property="og:url" content="${origin}/${page}/${id}">`));
    assert.ok(html.includes(`<meta property="og:image" content="${origin}${imagePath}">`));
    assert.match(html, /property="og:image:type" content="image\/jpeg"/);
    assert.doesNotMatch(html, /Protected|untrusted|tracking/);
  }

  const image = await fetch(base + imagePath);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/jpeg");
  assert.match(image.headers.get("cache-control"), /immutable/);
  const bytes = Buffer.from(await image.arrayBuffer());
  const { width, height, format } = await sharp(bytes).metadata();
  assert.deepEqual([width, height, format], [480, 480, "jpeg"]);
  assert.ok(bytes.length <= 160 * 1024);

  const legacy = await fetch(`${base}/_share-preview/games/${"b".repeat(24)}`);
  assert.match(await legacy.text(), /https:\/\/images\.example\.org\/photo\.jpg\?a=1&amp;b=%22%3C!--#/);
  for (const missing of ["c".repeat(24), "d".repeat(24)]) {
    assert.equal((await fetch(`${base}/_share-preview/games/${missing}`)).status, 204);
  }
  assert.equal((await fetch(`${base}/_share-preview/games/${id}/edit`)).status, 404);
  assert.equal((await fetch(base + imagePath.replace(/\.jpg$/, ".webp"))).status, 404);
});
