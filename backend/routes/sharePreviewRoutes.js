import express from "express";
import Activity from "../models/activitiesModel.js";
import Game from "../models/gamesModel.js";
import Lesson from "../models/lessonModel.js";
import { UPLOADED_IMAGE_NAME } from "../services/imageUploads.js";

const pages = {
  lessons: { label: "Lesson", model: Lesson },
  games: { label: "Game", model: Game },
  activities: { label: "Activity", model: Activity },
};
const detailPath = /^\/(lessons|games|activities)\/([a-f0-9]{24})\/?$/i;
const escapeAttribute = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
  .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const meta = (property, value) => `<meta property="${property}" content="${escapeAttribute(value)}">`;

function previewImage(source, origin) {
  if (typeof source !== "string" || !source.trim()) return null;
  const url = URL.parse(source, origin);
  if (!url || !["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;

  if (url.origin === origin) {
    const filename = url.pathname.startsWith("/uploads/") && url.pathname.slice("/uploads/".length);
    if (filename && UPLOADED_IMAGE_NAME.test(filename)) {
      return { url: `${origin}/api/uploads/share/v1/${filename.replace(/\.webp$/, ".jpg")}`, type: "image/jpeg" };
    }
    if (!/\.(?:jpe?g|png|gif|webp)$/i.test(url.pathname) || /^\/(?:api|_share-preview)\//i.test(url.pathname)) return null;
  }

  // Existing external images remain direct links. Only uploaded files are encoded locally.
  return { url: url.href };
}

export function createSharePreviewRouter({ origin = process.env.APP_ORIGIN || "http://localhost:5173" } = {}) {
  const router = express.Router();
  router.get(detailPath, async (req, res) => {
    const collection = req.params[0].toLowerCase();
    const id = req.params[1].toLowerCase();
    const { label, model } = pages[collection];
    res.set("Cache-Control", "no-store");
    try {
      const record = await model.findById(id).select("image").maxTimeMS(1000).lean();
      const image = previewImage(record?.image, origin);
      if (!image) return res.status(204).end();

      // Crawlers are anonymous. Publish only the image and a generic label.
      const tags = [
        meta("og:title", `${label} | The Way Service`),
        meta("og:type", "website"),
        meta("og:url", `${origin}/${collection}/${id}`),
        meta("og:image", image.url),
      ];
      if (image.type) tags.push(meta("og:image:type", image.type));
      res.type("html").end(tags.join("\n"));
    } catch {
      res.status(503).end();
    }
  });
  return router;
}
