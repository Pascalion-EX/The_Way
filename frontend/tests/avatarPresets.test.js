import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { AVATAR_PRESETS, getAvatarPreset } from "../../shared/avatarPresets.mjs";

test("every saved preset has a unique, optimized WebP profile picture", async () => {
  assert.equal(new Set(AVATAR_PRESETS.map(({ id }) => id)).size, AVATAR_PRESETS.length);
  assert.equal(new Set(AVATAR_PRESETS.map(({ image }) => image)).size, AVATAR_PRESETS.length);
  let totalBytes = 0;
  for (const { id, label, image } of AVATAR_PRESETS) {
    assert.match(id, /^[a-z]+$/);
    assert.ok(label);
    assert.match(image, /^[a-z-]+\.webp$/);
    const webp = await readFile(new URL(`../src/assets/avatars/${image}`, import.meta.url));
    assert.equal(webp.toString("ascii", 0, 4), "RIFF");
    assert.equal(webp.readUInt32LE(4) + 8, webp.length);
    assert.equal(webp.toString("ascii", 8, 16), "WEBPVP8 ");
    // VP8 stores the dimensions in the lower 14 bits after the frame marker.
    assert.equal(webp.readUInt16LE(26) & 0x3fff, 224);
    assert.equal(webp.readUInt16LE(28) & 0x3fff, 224);
    totalBytes += webp.length;
  }
  assert.ok(totalBytes <= 50 * 1024, `Avatar images total ${totalBytes} bytes`);
  assert.equal(getAvatarPreset(undefined), undefined);
  assert.equal(getAvatarPreset("unknown"), undefined);
  assert.equal(getAvatarPreset(""), undefined);
});
