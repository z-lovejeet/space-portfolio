// Prepares the site's sky from ESO's Milky Way panorama (a real photograph of the
// whole sky; credit "ESO/S. Brunier", CC BY 4.0 — keep the credit visible on the site).
//
//   1. Download the Large JPEG (6000×3000) of https://www.eso.org/public/images/eso0932a/
//   2. node scripts/prepare-sky.mjs path/to/eso0932a.jpg
//
// Writes, into public/textures/sky/:
//   milkyway-eso-6k.webp   the full panorama for the 3D sky sphere (equirectangular,
//                          galactic plane horizontal, galactic centre at the centre)
//   band-desktop.webp      for the 2D backdrop: 130° of the band at native resolution
//   band-mobile.webp       the same idea for phones: 100° of the band, lighter
//
// Needs ffmpeg (decode) and cwebp (encode). Black is set to true black: the photo's
// sky background (~8/255) is mapped to 0 with a soft toe, colour is lifted slightly.

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const src = process.argv[2];
if (!src) {
  console.error('usage: node scripts/prepare-sky.mjs path/to/eso0932a.jpg');
  process.exit(1);
}
const OUT = 'public/textures/sky';
const W = 6000;
const H = 3000;
const tmp = mkdtempSync(join(tmpdir(), 'sky-'));

// ---------- decode ----------
const raw = join(tmp, 'eso.rgb');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', raw]);
const px = readFileSync(raw);
if (px.length !== W * H * 3) throw new Error(`expected ${W}x${H}, got ${px.length / 3} pixels`);

// ---------- grade: true-black sky, gentle contrast, a touch more colour ----------
const BLACK = 9; // just above the background (mode ~7, median ~8)
const KNEE = 5; // soft toe so faint stars fade out instead of clipping
const SAT = 1.22;
const lut = new Float32Array(256);
for (let v = 0; v < 256; v++) {
  const x = v - BLACK;
  const toe = x <= -KNEE ? 0 : x >= KNEE ? x : ((x + KNEE) * (x + KNEE)) / (4 * KNEE);
  lut[v] = Math.pow(Math.max(0, toe) / (255 - BLACK), 1.06);
}
const graded = Buffer.alloc(px.length);
for (let i = 0; i < px.length; i += 3) {
  const r = lut[px[i]];
  const g = lut[px[i + 1]];
  const b = lut[px[i + 2]];
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  graded[i] = Math.max(0, Math.min(255, Math.round((l + (r - l) * SAT) * 255)));
  graded[i + 1] = Math.max(0, Math.min(255, Math.round((l + (g - l) * SAT) * 255)));
  graded[i + 2] = Math.max(0, Math.min(255, Math.round((l + (b - l) * SAT) * 255)));
}

const ppm = (w, h, data) => Buffer.concat([Buffer.from(`P6\n${w} ${h}\n255\n`), data]);
const webp = (file, q, extra = []) => execFileSync('cwebp', ['-quiet', '-q', String(q), '-m', '6', '-sharp_yuv', ...extra, file]);

// ---------- 3D: the whole panorama ----------
const panoPpm = join(tmp, 'pano.ppm');
writeFileSync(panoPpm, ppm(W, H, graded));
webp(panoPpm, 82, ['-o', `${OUT}/milkyway-eso-6k.webp`]);

// ---------- 2D: native-resolution strips of the band ----------
// No reprojection and no magnification: a straight crop of the panorama, one source
// pixel per output pixel, so every star stays sharp. The site lays it diagonally.
function strip(lonSpan, latSpan) {
  const cw = Math.round((lonSpan / 360) * W);
  const ch = Math.round((latSpan / 180) * H);
  const x0 = Math.round(W / 2 - cw / 2);
  const y0 = Math.round(H / 2 - ch / 2);
  const out = Buffer.alloc(cw * ch * 3);
  for (let y = 0; y < ch; y++) graded.copy(out, y * cw * 3, ((y0 + y) * W + x0) * 3, ((y0 + y) * W + x0 + cw) * 3);
  return { cw, ch, out };
}
// Desktop: 130° of the band around the core
{
  const { cw, ch, out } = strip(130, 64);
  const f = join(tmp, 'band-desktop.ppm');
  writeFileSync(f, ppm(cw, ch, out));
  webp(f, 84, ['-o', `${OUT}/band-desktop.webp`]);
}
// Phones: 100° around the core, at 70% scale (still finer than a phone shows it)
{
  const { cw, ch, out } = strip(100, 50);
  const f = join(tmp, 'band-mobile.ppm');
  writeFileSync(f, ppm(cw, ch, out));
  webp(f, 80, ['-resize', String(Math.round(cw * 0.7)), '0', '-o', `${OUT}/band-mobile.webp`]);
}

console.log('wrote milkyway-eso-6k.webp, band-desktop.webp, band-mobile.webp');
