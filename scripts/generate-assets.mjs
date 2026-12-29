import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const episodesDir = path.join(root, "public", "episodes");
const thumbsDir = path.join(episodesDir, "thumbs");
const ogDir = path.join(episodesDir, "og");

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);

await fs.mkdir(thumbsDir, { recursive: true });
await fs.mkdir(ogDir, { recursive: true });

async function isUpToDate(srcPath, destPath) {
  try {
    const [srcStat, destStat] = await Promise.all([
      fs.stat(srcPath),
      fs.stat(destPath),
    ]);
    return destStat.mtimeMs >= srcStat.mtimeMs;
  } catch {
    return false;
  }
}

const entries = await fs.readdir(episodesDir, { withFileTypes: true });
let generated = 0;

for (const entry of entries) {
  if (!entry.isFile()) continue;
  const ext = path.extname(entry.name).toLowerCase();
  if (!IMAGE_EXTS.has(ext)) continue;

  const slug = path.basename(entry.name, ext);
  const srcPath = path.join(episodesDir, entry.name);
  const thumbPath = path.join(thumbsDir, `${slug}.webp`);
  const ogPath = path.join(ogDir, `${slug}.webp`);

  const [thumbReady, ogReady] = await Promise.all([
    isUpToDate(srcPath, thumbPath),
    isUpToDate(srcPath, ogPath),
  ]);

  if (thumbReady && ogReady) continue;

  if (!thumbReady) {
    await sharp(srcPath)
      .resize(480, 360, { fit: "cover", position: "top" })
      .webp({ quality: 82 })
      .toFile(thumbPath);
  }

  if (!ogReady) {
    await sharp(srcPath)
      .resize(1200, 630, { fit: "cover", position: "top" })
      .webp({ quality: 85 })
      .toFile(ogPath);
  }

  generated++;
  console.log(`Generated assets: ${slug}`);
}

console.log(
  generated > 0
    ? `Asset pipeline finished (${generated} updated).`
    : "Asset pipeline up to date.",
);
