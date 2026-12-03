// The stack, as a panel in the hero's style: categories in two columns, each
// tech's icon with its name under it. Icons are skillicons.dev's dark set,
// vendored in ./icons (SVGs shown through <img> cannot load external files).
import { readFile } from 'node:fs/promises';
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

const GROUPS = [
  ['languages', [['ts', 'TypeScript'], ['py', 'Python'], ['go', 'Go'], ['cpp', 'C++'], ['js', 'JavaScript']]],
  ['data', [['postgres', 'PostgreSQL'], ['mysql', 'MySQL'], ['mongodb', 'MongoDB'], ['dynamodb', 'DynamoDB'], ['redis', 'Redis']]],
  ['backend', [['nodejs', 'Node.js'], ['nestjs', 'NestJS'], ['fastapi', 'FastAPI'], ['django', 'Django']]],
  ['ml', [['pytorch', 'PyTorch'], ['sklearn', 'scikit-learn']]],
  ['frontend', [['react', 'React'], ['nextjs', 'Next.js'], ['angular', 'Angular'], ['astro', 'Astro'], ['tailwind', 'Tailwind'], ['electron', 'Electron']]],
  ['cloud', [['aws', 'AWS'], ['azure', 'Azure'], ['gcp', 'GCP'], ['docker', 'Docker'], ['kubernetes', 'Kubernetes'], ['githubactions', 'Actions']]],
];

const W = 1000;
const PAD = 40;
const COL_W = (W - 2 * PAD) / 2;
const CELL = 76; // horizontal room per icon
const ICON = 38;
const ROW_H = 112; // label + icon + name + gap

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Inlines an icon at (x, y), its ids prefixed so icons cannot clash. */
async function icon(name, x, y) {
  const raw = await readFile(new URL(`./icons/${name}.svg`, import.meta.url), 'utf8');
  const p = `${name}-`;
  return raw
    .trim()
    .replace(/id="([^"]+)"/g, `id="${p}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${p}$1"`)
    .replace(/^<svg width="\d+" height="\d+"/, `<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${ICON}" height="${ICON}"`);
}

export async function buildStack() {
  const parts = [];
  let n = 0;
  for (const [g, [label, items]] of GROUPS.entries()) {
    const gx = PAD + (g % 2) * COL_W;
    const gy = 34 + Math.floor(g / 2) * ROW_H;
    parts.push(`<text x="${gx}" y="${gy}" fill="${C.dim}" style="font-size:12px"><tspan>~/stack/</tspan><tspan fill="${C.text}">${esc(label)}</tspan></text>`);
    parts.push(`<path d="M${gx + (10 + label.length) * 7.2 + 8} ${gy - 4}H${gx + COL_W - 40}" stroke="${C.line}"/>`);
    for (const [i, [name, title]] of items.entries()) {
      const cx = gx + i * CELL + CELL / 2 - 10;
      const svg = await icon(name, cx - ICON / 2, gy + 14);
      parts.push(
        `<g class="in" style="animation-delay:${(0.15 + n++ * 0.045).toFixed(2)}s">${svg}<text x="${cx}" y="${gy + 14 + ICON + 18}" text-anchor="middle" fill="${C.text}" fill-opacity=".85" style="font-size:11px">${esc(title)}</text></g>`,
      );
    }
  }
  const H = 34 + Math.ceil(GROUPS.length / 2) * ROW_H - 8;

  const fonts = await fontFaces({
    400: '~/stack/' + GROUPS.map(([l, items]) => l + items.map(([, t]) => t).join('')).join(''),
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Stack. ${GROUPS.map(([l, items]) => `${l}: ${items.map(([, t]) => t).join(', ')}`).join('; ')}">
<style>
${fonts}
text{font-family:${FONT_STACK}}
.in{opacity:0;animation:in .6s ease-out forwards}
@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.in{animation:none;opacity:1}}
</style>
<defs><clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath></defs>
<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  ${parts.join('\n  ')}
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}
