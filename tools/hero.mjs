// Banner: name, title, a `whoami` block and the rotating 3D JG core.
import { core3d } from './lib/core3d.mjs';
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

const W = 1000;
const H = 330;

const NAME = 'JOÃO GABRIEL SCHELEDER';
const TITLE = 'Senior Software Engineer';
const TITLE_REST = ' + AI + Cloud';
const PROMPT = '$ whoami';
const WHOAMI = [
  ['focus', 'agent orchestration · harnesses'],
  ['stack', 'TypeScript · Go · Python · C++'],
  ['low-level', 'CUDA · Vulkan · concurrency'],
  ['cloud', 'AWS · Azure · GCP · Docker'],
];
const TOPLEFT = '~/joao-gabriel';
const TOPRIGHT = 'online';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export async function buildHero() {
  const X = 56;
  const fs = 14.5;
  const keyW = 11 * fs * 0.6; // key column: 10 chars + gap
  const who = WHOAMI.map(
    ([k, v], i) =>
      `<text x="${X}" y="${222 + i * 24}" font-size="${fs}"><tspan fill="${C.cyan}" fill-opacity=".85">${esc(k)}</tspan><tspan x="${(X + keyW).toFixed(1)}" fill="${C.text}">${esc(v)}</tspan></text>`,
  ).join('');

  const fonts = await fontFaces({
    400: TOPLEFT + TOPRIGHT + PROMPT + TITLE_REST + WHOAMI.flat().join(''),
    700: TITLE,
    800: NAME,
  });

  const grid = [];
  const horizon = 262;
  for (let i = -14; i <= 14; i++) grid.push(`M${500 + i * 18} ${horizon}L${500 + i * 120} ${H}`);
  for (let k = 1; k <= 6; k++) grid.push(`M0 ${(horizon + (H - horizon) * Math.pow(k / 6, 1.8)).toFixed(1)}H${W}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="João Gabriel Scheleder — Senior Software Engineer + AI + Cloud">
<style>
${fonts}
text{font-family:${FONT_STACK};white-space:pre}
.name{font-weight:800;letter-spacing:.5px}
.ga{animation:ga 7s infinite steps(1)}
@keyframes ga{0%,90%,100%{opacity:0;transform:none}91%{opacity:.8;transform:translate(-3px,1px)}93%{opacity:.8;transform:translate(3px,-1px)}95%{opacity:0}}
.scan{animation:scan 7s linear infinite}
@keyframes scan{from{transform:translateY(-80px)}to{transform:translateY(${H + 20}px)}}
.blink{animation:blink 1.05s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{50%{opacity:.25}}
.mb,.ms{fill:none}
.ms{stroke-opacity:.45}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" fill-opacity=".025"/></pattern>
  <linearGradient id="scanbar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".85" stop-color="${C.cyan}" stop-opacity=".04"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".1"/>
  </linearGradient>
  <linearGradient id="gridfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".14"/></linearGradient>
  <radialGradient id="coreglow"><stop offset="0" stop-color="${C.accent}" stop-opacity=".08"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient>
  <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
</defs>

<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <path d="${grid.join('')}" stroke="url(#gridfade)" stroke-width="1" fill="none"/>
  <circle cx="815" cy="182" r="170" fill="url(#coreglow)"/>

  <!-- top bar -->
  <circle cx="34" cy="30" r="4.5" fill="#FF5F57" fill-opacity=".85"/><circle cx="50" cy="30" r="4.5" fill="#FEBC2E" fill-opacity=".85"/><circle cx="66" cy="30" r="4.5" fill="#28C840" fill-opacity=".85"/>
  <text x="86" y="34.5" font-size="12.5" fill="${C.dim}">${TOPLEFT}</text>
  <circle class="pulse" cx="${W - 84}" cy="30" r="4" fill="${C.cyan}"/>
  <text x="${W - 72}" y="34.5" font-size="12.5" fill="${C.dim}">${TOPRIGHT}</text>
  <path d="M0 52.5H${W}" stroke="${C.line}"/>

  <!-- identity -->
  <text class="name ga" x="${X - 2}" y="112" font-size="37" fill="${C.cyan}">${NAME}</text>
  <text class="name" x="${X}" y="112" font-size="37" fill="${C.text}">${NAME}</text>
  <text x="${X}" y="148" font-size="20"><tspan font-weight="700" fill="${C.accent}">${TITLE}</tspan><tspan fill="${C.dim}">${TITLE_REST}</tspan></text>

  <!-- whoami -->
  <path d="M${X} 170.5H600" stroke="${C.line}"/>
  <text x="${X}" y="196" font-size="${fs}" fill="${C.dim}">${PROMPT}</text>
  ${who}

  <!-- 3D JG core -->
  <g transform="translate(815 182)" filter="url(#glow)">
    ${core3d({ scale: 12, frames: 90, dur: 18, main: C.accent, cage: C.cyan })}
  </g>

  <rect width="${W}" height="${H}" fill="url(#scanlines)"/>
  <rect class="scan" width="${W}" height="80" fill="url(#scanbar)"/>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}
