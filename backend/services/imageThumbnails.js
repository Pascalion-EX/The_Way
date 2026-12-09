import { randomUUID } from "node:crypto";
import { access, link, mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { UPLOADED_IMAGE_NAME, uploadsDirectory } from "./imageUploads.js";

export const THUMBNAIL_DIMENSION = 480;
export const MAX_THUMBNAIL_BYTES = 40 * 1024;

const card = {
  version: "v1",
  extension: ".webp",
  filenamePattern: UPLOADED_IMAGE_NAME,
  resize: { fit: "inside", withoutEnlargement: true },
  maxBytes: MAX_THUMBNAIL_BYTES,
  encode: (image) => image.webp({ quality: 60 }),
};
const share = {
  version: "share-v1",
  extension: ".jpg",
  filenamePattern: /^[a-f0-9]{64}\.jpg$/,
  resize: { fit: "contain", background: "white" },
  maxBytes: 160 * 1024,
  encode: (image) => image.flatten({ background: "white" }).jpeg({ quality: 80 }),
};

const pending = new Map();
let processing = Promise.resolve();

async function createThumbnail(source, target, directory, { resize, maxBytes, encode }) {
  // Only one image is decoded at a time per API worker during a cold-cache burst.
  const image = sharp(source, { limitInputPixels: 20_000_000, failOn: "warning" });
  const deadline = performance.now() + 5000;
  let dimension = THUMBNAIL_DIMENSION;
  let output;
  while (true) {
    const seconds = Math.ceil((deadline - performance.now()) / 1000);
    if (seconds <= 0) throw new Error("Thumbnail processing timed out");
    const resized = image.clone().rotate().resize({
      ...resize, width: dimension, height: dimension,
    });
    const result = await encode(resized).timeout({ seconds }).toBuffer({ resolveWithObject: true });
    output = result.data;
    if (output.length <= maxBytes) break;
    const scale = Math.min(0.9, Math.sqrt(maxBytes / output.length) * 0.9);
    dimension = Math.max(1, Math.floor(Math.max(result.info.width, result.info.height) * scale));
  }

  await mkdir(directory, { recursive: true, mode: 0o755 });
  const temporary = join(directory, `.${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, output, { flag: "wx", mode: 0o644 });
    try {
      // Both API replicas share this cache; publish complete files atomically.
      await link(temporary, target);
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  } finally {
    await unlink(temporary).catch((error) => { if (error.code !== "ENOENT") throw error; });
  }
}

async function thumbnailPath(filename, directory, profile) {
  if (!profile.filenamePattern.test(filename)) {
    throw Object.assign(new Error("Image not found"), { code: "ENOENT" });
  }
  // Version the cache and public URL whenever the encoding settings change.
  // Hidden derived files stay out of image backups and regenerate after restore.
  const cache = join(directory, ".thumbnails", profile.version);
  const target = join(cache, filename);
  try {
    await access(target);
    return target;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  const source = join(directory, `${filename.slice(0, -profile.extension.length)}.webp`);
  await access(source);
  if (!pending.has(target)) {
    const task = processing.then(() => createThumbnail(source, target, cache, profile));
    processing = task.catch(() => {});
    pending.set(target, task);
    task.finally(() => pending.delete(target)).catch(() => {});
  }
  await pending.get(target);
  return target;
}

export const imageThumbnailPath = (filename, directory = uploadsDirectory()) => thumbnailPath(filename, directory, card);

export const shareImagePath = (filename, directory = uploadsDirectory()) => thumbnailPath(filename, directory, share);
