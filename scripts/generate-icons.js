/**
 * Draws the app icon as pixel art and rasterises it to the PNGs the manifest
 * asks for. Run with `npm run icons`; the results are committed, so a normal
 * build does not need sharp.
 *
 *   public/icons/icon-192.png
 *   public/icons/icon-512.png
 *   public/icons/icon-maskable-512.png
 *   public/icons/favicon.svg
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');

const PARCHMENT = '#F7EAD0';
const WOOD_DARK = '#7A4B2A';

const COLORS = {
  o: '#5C3720', // outline
  w: WOOD_DARK, // pot shade
  m: '#B07C4F', // pot body
  l: '#C9A278', // highlight
  s: '#7B9E52', // steam, in sage
};

// A pot on a 20x20 grid: steam, lid, rim, body with two handles.
const ART = [
  '....................',
  '......ss..ss........',
  '.....ss..ss...ss....',
  '......ss..ss.ss.....',
  '.....ss..ss...ss....',
  '.........ww.........',
  '....oooooooooooo....',
  '....ollmmmmmmmmo....',
  '.oooooooooooooooooo.',
  '.owwwwwwwwwwwwwwwwo.',
  '..ommmmmmmmmmmmmmo..',
  'ooollmmmmmmmmmmmmooo',
  'ooollmmmmmmmmmmmmooo',
  '..ollmmmmmmmmmmmmo..',
  '..ollmmmmmmmmmmmmo..',
  '..ommmmmmmmmmmmmmo..',
  '..owwwwwwwwwwwwwwo..',
  '..oooooooooooooooo..',
  '....................',
  '....................',
];

/** One <rect> per pixel, merged along each row so the file stays small. */
function pixels() {
  const out = [];
  ART.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let run = 1;
      while (row[x + run] === ch) run += 1;
      if (ch !== '.') {
        out.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${COLORS[ch]}"/>`);
      }
      x += run;
    }
  });
  return out.join('');
}

const ART_RECTS = pixels();

/**
 * @param {number} size    canvas edge in px
 * @param {boolean} masked maskable icons keep everything inside the safe zone
 *                         and bleed their background to the edges
 */
function svg(size, masked) {
  const artScale = (size * (masked ? 0.5 : 0.66)) / 20;
  const offset = (size - artScale * 20) / 2;

  // Maskable icons get cropped to whatever shape the launcher likes, so only
  // the central 80% circle is guaranteed. No frame there — a round mask would
  // slice its corners off. Just the pot, well inside the safe zone, on a field
  // that bleeds to every edge.
  const background = masked
    ? `<rect width="${size}" height="${size}" fill="${PARCHMENT}"/>`
    : `<rect x="${size * 0.02}" y="${size * 0.02}" width="${size * 0.96}" height="${
        size * 0.96
      }" rx="${size * 0.2}" fill="${PARCHMENT}" stroke="${WOOD_DARK}" stroke-width="${
        size * 0.04
      }"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">${background}<g transform="translate(${offset} ${offset}) scale(${artScale})">${ART_RECTS}</g></svg>`;
}

fs.mkdirSync(OUT, { recursive: true });

const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
];

for (const [file, size, masked] of targets) {
  await sharp(Buffer.from(svg(size, masked))).png().toFile(path.join(OUT, file));
  console.log(`wrote ${file}`);
}

fs.writeFileSync(path.join(OUT, 'favicon.svg'), `${svg(64, false)}\n`);
console.log('wrote favicon.svg');
