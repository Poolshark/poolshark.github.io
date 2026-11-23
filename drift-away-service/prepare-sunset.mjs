import { rename, rm, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const original = new URL("./assets/sunset.jpg", import.meta.url);
const crops = [
  { file: "sunset-mobile.jpg", width: 960, height: 1056, quality: 76 },
  { file: "sunset-desktop.jpg", width: 1920, height: 1200, quality: 80 },
];

async function statIfPresent(file) {
  try {
    return await stat(file);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

const source = await statIfPresent(original);
const script = await stat(new URL(import.meta.url));
for (const { file, width, height, quality } of crops) {
  const output = new URL(`./assets/${file}`, import.meta.url);
  if (!source) {
    await rm(output, { force: true });
    continue;
  }

  const current = await statIfPresent(output);
  if (current && current.mtimeMs >= Math.max(source.mtimeMs, source.ctimeMs, script.mtimeMs)) continue;

  const jpeg = await sharp(fileURLToPath(original))
    .autoOrient()
    .resize(width, height, { fit: "cover", withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();

  const temporary = new URL(`${output.href}.${process.pid}.tmp`);
  await writeFile(temporary, jpeg);
  await rename(temporary, output);
  console.log(`Prepared ${file} (${Math.round(jpeg.length / 1024)} KiB)`);
}
