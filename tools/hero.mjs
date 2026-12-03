import { core3d } from './lib/core3d.mjs';
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

const W = 1000;
const H = 330;

const PHRASES = [
  'senior full-stack engineer',
  'orchestrating AI coding agents',
  'humans steer · agents execute',
];
const TAGS = ['agentic coding', 'harness engineering', 'context engineering', 'cloud-native'];

const LABEL = '// hello world, i am';
const NAME1 = 'JOÃO GABRIEL';
const NAME2 = 'SCHELEDER';
const TOPLEFT = '~/joao-gabriel';
const TOPRIGHT = 'online';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Discrete SMIL timeline that types, holds and deletes each phrase in turn. */
function typingTimeline(cw, { slot = 5, typeStep = 0.055, delStep = 0.022, hold = 0.8 } = {}) {
  const T = slot * PHRASES.length;
  const events = []; // [time, phraseIdx, chars]
  PHRASES.forEach((p, i) => {
    const t0 = i * slot + 0.3;
    for (let c = 0; c <= p.length; c++) events.push([t0 + c * typeStep, i, c]);
    const tDel = (i + 1) * slot - hold - p.length * delStep;
    for (let c = p.length; c >= 0; c--) events.push([tDel + (p.length - c) * delStep, i, c]);
  });
  events.sort((a, b) => a[0] - b[0]);
  const times = [0, ...events.map((e) => e[0])];
  const state = PHRASES.map(() => 0);
  const widths = PHRASES.map(() => [0]);
  const cursor = [0];
  for (const [, i, c] of events) {
    state[i] = c;
    PHRASES.forEach((_, j) => widths[j].push(+(state[j] * cw).toFixed(1)));
    cursor.push(+(state.reduce((a, b) => a + b, 0) * cw).toFixed(1));
  }
  const keyTimes = times.map((t) => +(t / T).toFixed(4)).join(';');
  return { T, keyTimes, widths: widths.map((w) => w.join(';')), cursor: cursor.join(';') };
}

export async function buildHero() {
  const typeSize = 19;
  const cw = typeSize * 0.6; // JetBrains Mono advance = 600/1000 em
  const tl = typingTimeline(cw);
  const tx = 82; // typed text x

  const tagSize = 12;
  let px = 56;
  const tags = TAGS.map((t) => {
    const w = t.length * tagSize * 0.6 + 22;
    const g = `<g transform="translate(${px.toFixed(1)} 272)">
      <rect width="${w.toFixed(1)}" height="26" rx="4" fill="${C.green}" fill-opacity=".06" stroke="${C.green}" stroke-opacity=".55"/>
      <text x="11" y="17.5" font-size="${tagSize}" fill="${C.green}">${esc(t)}</text></g>`;
    px += w + 10;
    return g;
  }).join('');

  const typed = PHRASES.map(
    (p, i) => `
    <clipPath id="tc${i}"><rect x="${tx}" y="214" height="34" width="0">
      <animate attributeName="width" dur="${tl.T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${tl.keyTimes}" values="${tl.widths[i]}"/>
    </rect></clipPath>`,
  ).join('');
  const typedText = PHRASES.map(
    (p, i) => `<text x="${tx}" y="240" font-size="${typeSize}" fill="${C.text}" clip-path="url(#tc${i})">${esc(p)}</text>`,
  ).join('');

  const fonts = await fontFaces({
    400: LABEL + PHRASES.join('') + TAGS.join('') + TOPLEFT + TOPRIGHT + '>_',
    800: NAME1 + NAME2,
  });

  // Synthwave floor grid, kept faint.
  const grid = [];
  const horizon = 250;
  for (let i = -14; i <= 14; i++) grid.push(`M${500 + i * 18} ${horizon}L${500 + i * 120} ${H}`);
  for (let k = 1; k <= 6; k++) {
    const y = horizon + (H - horizon) * Math.pow(k / 6, 1.8);
    grid.push(`M0 ${y.toFixed(1)}H${W}`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="João Gabriel Scheleder — senior full-stack engineer building with AI agents">
<style>
${fonts}
text{font-family:${FONT_STACK}}
.name{font-weight:800;letter-spacing:1px}
.ga{animation:ga 6.5s infinite steps(1)}
.gb{animation:gb 6.5s infinite steps(1)}
@keyframes ga{0%,90%,100%{opacity:0;transform:none}91%{opacity:.9;transform:translate(-4px,1px)}93%{opacity:.9;transform:translate(3px,-2px)}95%{opacity:0}}
@keyframes gb{0%,90%,100%{opacity:0;transform:none}91.5%{opacity:.9;transform:translate(4px,-1px)}94%{opacity:.9;transform:translate(-2px,2px)}96%{opacity:0}}
.scan{animation:scan 7s linear infinite}
@keyframes scan{from{transform:translateY(-80px)}to{transform:translateY(${H + 20}px)}}
.blink{animation:blink 1.05s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{50%{opacity:.25}}
.mb,.ms{fill:none}
.ms{stroke-opacity:.5}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" fill-opacity=".025"/></pattern>
  <linearGradient id="scanbar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".85" stop-color="${C.cyan}" stop-opacity=".05"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".12"/>
  </linearGradient>
  <radialGradient id="coreglow"><stop offset="0" stop-color="${C.green}" stop-opacity=".16"/><stop offset="1" stop-color="${C.green}" stop-opacity="0"/></radialGradient>
  <linearGradient id="gridfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".16"/></linearGradient>
  <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
  ${typed}
</defs>

<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <path d="${grid.join('')}" stroke="url(#gridfade)" stroke-width="1" fill="none"/>
  <circle cx="800" cy="165" r="190" fill="url(#coreglow)"/>

  <!-- top bar -->
  <circle cx="34" cy="30" r="4.5" fill="#FF5F57" fill-opacity=".85"/><circle cx="50" cy="30" r="4.5" fill="#FEBC2E" fill-opacity=".85"/><circle cx="66" cy="30" r="4.5" fill="#28C840" fill-opacity=".85"/>
  <text x="86" y="34.5" font-size="12.5" fill="${C.dim}">${TOPLEFT}</text>
  <circle class="pulse" cx="${W - 84}" cy="30" r="4" fill="${C.green}"/>
  <text x="${W - 72}" y="34.5" font-size="12.5" fill="${C.dim}">${TOPRIGHT}</text>
  <path d="M0 52.5H${W}" stroke="${C.line}"/>

  <!-- identity -->
  <text x="56" y="98" font-size="15" fill="${C.dim}">${LABEL}</text>
  <g>
    <g class="ga" fill="${C.cyan}"><text class="name" x="54" y="148" font-size="48">${NAME1}</text><text class="name" x="54" y="200" font-size="48">${NAME2}</text></g>
    <g class="gb" fill="${C.green}"><text class="name" x="56" y="148" font-size="48">${NAME1}</text><text class="name" x="56" y="200" font-size="48">${NAME2}</text></g>
    <text class="name" x="55" y="148" font-size="48" fill="${C.text}">${NAME1}</text>
    <text class="name" x="55" y="200" font-size="48" fill="none" stroke="${C.green}" stroke-width="1.3">${NAME2}</text>
  </g>

  <!-- typing line -->
  <text x="56" y="240" font-size="${typeSize}" fill="${C.green}">&gt;</text>
  ${typedText}
  <rect class="blink" x="${tx + 1}" y="224" width="${(cw - 1).toFixed(1)}" height="21" fill="${C.green}" fill-opacity=".9">
    <animateTransform attributeName="transform" type="translate" dur="${tl.T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${tl.keyTimes}" values="${tl.cursor
      .split(';')
      .map((x) => `${x} 0`)
      .join(';')}"/>
  </rect>

  ${tags}

  <!-- 3D JG core -->
  <g transform="translate(800 172)" filter="url(#glow)">
    ${core3d({ scale: 12.5, frames: 90, dur: 18, main: C.green, cage: C.cyan })}
  </g>

  <rect width="${W}" height="${H}" fill="url(#scanlines)"/>
  <rect class="scan" width="${W}" height="80" fill="url(#scanbar)"/>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}
