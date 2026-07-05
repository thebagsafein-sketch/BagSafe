// Convert /public/india-map.avif (India shape on white background)
// into /public/india-mask.png where the India shape is opaque black and
// everything else is transparent. That PNG is used as a CSS mask so we
// can fill the shape with the brand colour.
const sharp = require("../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp");
const path = require("path");

const input = path.join(__dirname, "..", "public", "india-map.avif");
const output = path.join(__dirname, "..", "public", "india-mask.png");

async function main() {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const out = Buffer.alloc(width * height * 4);
  const whiteThreshold = 235;

  for (let i = 0, j = 0; i < data.length; i += channels, j += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = (r + g + b) / 3;
    const isIndia = lum > whiteThreshold; // AVIF: India is WHITE cutout, background is BLUE
    // opaque black where India is, transparent elsewhere
    out[j] = 0;
    out[j + 1] = 0;
    out[j + 2] = 0;
    out[j + 3] = isIndia ? 255 : 0;
  }

  await sharp(out, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(output);

  console.log(`Wrote ${output} (${width}x${height})`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
