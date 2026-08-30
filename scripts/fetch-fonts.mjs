/**
 * Re-downloads the self-hosted font files into public/fonts.
 *
 * The app ships Nunito and Pixelify Sans (both SIL Open Font License 1.1) as
 * local files rather than linking Google Fonts, so that typography survives
 * offline and the app makes no third-party request. The results are committed;
 * run this only to refresh them.
 *
 *   node scripts/fetch-fonts.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'fonts');

// Google serves woff2 only to browsers that advertise support for it.
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

const FAMILIES = [
  {
    // Nunito carries the Cyrillic the Russian UI needs.
    query: 'Nunito:wght@400;600;800',
    family: 'Nunito',
    subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'],
    axis: '200 1000',
  },
  {
    // Pixelify Sans is Latin-only, and is declared that way on purpose.
    query: 'Pixelify+Sans:wght@400;700',
    family: 'Pixelify Sans',
    subsets: ['latin', 'latin-ext'],
    axis: '400 700',
  },
];

function parse(css) {
  const blocks = [];
  const re = /\/\*\s*([a-z-]+)\s*\*\/\s*@font-face\s*\{([^}]+)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const body = m[2];
    const get = (k) => (body.match(new RegExp(`${k}:\\s*([^;]+);`)) || [])[1]?.trim();
    blocks.push({
      subset: m[1],
      url: body.match(/url\((https:[^)]+)\)/)[1],
      range: get('unicode-range'),
    });
  }
  return blocks;
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const faces = [];
let total = 0;

for (const spec of FAMILIES) {
  const css = await (
    await fetch(`https://fonts.googleapis.com/css2?family=${spec.query}&display=swap`, {
      headers: { 'User-Agent': UA },
    })
  ).text();

  // These are variable fonts: one file per subset serves every weight, so the
  // per-weight @font-face blocks all point at the same URL. Keep one each.
  const seen = new Set();

  for (const block of parse(css)) {
    if (!spec.subsets.includes(block.subset) || seen.has(block.subset)) continue;
    seen.add(block.subset);

    const buf = Buffer.from(await (await fetch(block.url)).arrayBuffer());
    const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
    const slug = spec.family.toLowerCase().replace(/\s+/g, '-');
    const file = `${slug}-${block.subset}-${hash}.woff2`;

    fs.writeFileSync(path.join(OUT, file), buf);
    total += buf.length;

    faces.push(
      `/* ${spec.family} — ${block.subset} */\n@font-face {\n` +
        `  font-family: '${spec.family}';\n  font-style: normal;\n` +
        `  font-weight: ${spec.axis};\n  font-display: swap;\n` +
        `  src: url('./${file}') format('woff2-variations');\n` +
        `  unicode-range: ${block.range};\n}`
    );
  }
}

fs.writeFileSync(
  path.join(OUT, 'fonts.css'),
  `/* Self-hosted subsets of Nunito and Pixelify Sans (SIL Open Font License 1.1),
   downloaded from Google Fonts by scripts/fetch-fonts.mjs and kept in the repo
   so the app keeps its typography with no network and no third-party request.

   The unicode-range on each face is what makes the split in the brief hold:
   Pixelify Sans is declared for Latin only, so a Cyrillic character can never
   be drawn from it. It resolves to Nunito — the next family in the stack, which
   we also ship — rather than to whatever the system would substitute. */

${faces.join('\n\n')}
`
);

console.log(`${faces.length} files, ${(total / 1024).toFixed(0)} kB`);
