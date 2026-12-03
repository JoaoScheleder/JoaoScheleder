// The numbers behind the notes, as a strip in the hero's style: four big
// figures with what they count underneath.
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

const STATS = [
  ['6+', 'years', 'shipping software', 'end to end'],
  ['5', 'systems', 'shipped in 15 months:', 'web, APIs and mobile'],
  ['30+', 'dashboards', 'over millions of rows', 'of operations data'],
  ['1k+', 'procedures', 'SQL stored procedures', 'tuned for speed'],
];

const W = 1000;
const H = 150;
const PAD = 28;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export async function buildStats() {
  const colW = (W - 2 * PAD) / STATS.length;
  const cells = STATS.map(([num, unit, l1, l2], i) => {
    const x = PAD + i * colW + 22;
    const sep = i ? `<path d="M${(PAD + i * colW).toFixed(1)} 34V${H - 34}" stroke="${C.line}"/>` : '';
    return `${sep}<g class="in" style="animation-delay:${(0.1 + i * 0.12).toFixed(2)}s">
    <text x="${x}" y="72"><tspan class="num" fill="${C.accent}">${esc(num)}</tspan><tspan dx="8" fill="${C.text}" style="font-size:14px">${esc(unit)}</tspan></text>
    <text x="${x}" y="100" fill="${C.dim}">${esc(l1)}</text>
    <text x="${x}" y="118" fill="${C.dim}">${esc(l2)}</text></g>`;
  }).join('\n  ');

  const fonts = await fontFaces({
    400: STATS.map(([, u, a, b]) => u + a + b).join(''),
    800: STATS.map(([n]) => n).join(''),
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${STATS.map(([n, u, a, b]) => `${n} ${u} ${a} ${b}`).join('; ')}">
<style>
${fonts}
text{font-family:${FONT_STACK};font-size:12.5px}
.num{font-weight:800;font-size:38px;letter-spacing:-1px}
.in{opacity:0;animation:in .6s ease-out forwards}
@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.in{animation:none;opacity:1}}
</style>
<defs><clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath></defs>
<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  ${cells}
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}
