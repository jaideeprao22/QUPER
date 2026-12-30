// Regenerate the first frame without a graphics driver. Requires Node 22.2+.
const { writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { crc32, deflateSync } = require("node:zlib");
const kit = require("../sculpture.js");

function portrait(width, height, aa = 2, yaw = -37, pitch = -1) {
  const { model, pose, raster, studio, SIZE, TOP, SPAN, RAD } = kit;
  const mesh = model();
  const buffer = new Float32Array(mesh.count * 12);
  const map = studio(SIZE);
  const output = new Uint8ClampedArray(width * height * 4);
  const pixels = new Uint8ClampedArray(output.length * aa * aa);
  pose(mesh, buffer, yaw * RAD, pitch * RAD);
  raster(mesh, buffer, pixels, new Float32Array(pixels.length / 4),
    width * aa, height * aa, map, SIZE, height * aa / SPAN, TOP);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let i = 0; i < aa; i++) {
        for (let j = 0; j < aa; j++) {
          const p = ((y * aa + i) * width * aa + x * aa + j) * 4;
          if (pixels[p+3]) {
            r += pixels[p];
            g += pixels[p+1];
            b += pixels[p+2];
            a++;
          }
        }
      }
      if (a) {
        const p = (y * width + x) * 4;
        output[p] = r / a;
        output[p+1] = g / a;
        output[p+2] = b / a;
        output[p+3] = a * 255 / (aa * aa);
      }
    }
  }
  return output;
}

function word(value) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(value);
  return bytes;
}

function chunk(tag, data) {
  const payload = Buffer.concat([Buffer.from(tag), data]);
  return Buffer.concat([word(data.length), payload, word(crc32(payload))]);
}

const width = 1130, height = 1000;
const picture = portrait(width, height);
const header = Buffer.concat([word(width), word(height), Buffer.from([8, 6, 0, 0, 0])]);
const stride = 4 * width;
const scanlines = Buffer.alloc((stride + 1) * height);
// PNG Sub filter stores each channel relative to the pixel on its left.
for (let y = 0; y < height; y++) {
  const start = (stride + 1) * y;
  scanlines[start] = 1;
  for (let x = 0; x < stride; x++) {
    const p = stride * y + x;
    scanlines[start + x + 1] = picture[p] - (x < 4 ? 0 : picture[p - 4]);
  }
}

writeFileSync(join(__dirname, "..", "portrait.png"), Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", header),
  chunk("IDAT", deflateSync(scanlines, { level: 9 })),
  chunk("IEND", Buffer.alloc(0))
]));
