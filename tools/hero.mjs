import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

const W = 1000;
const H = 300;

const PHRASES = [
  'senior full-stack engineer',
  'agentic coding · harness engineering',
  'building software with AI agents',
];
const TAGS = ['agentic coding', 'agent harnesses', 'full-stack', 'cloud'];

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
  const maxLen = Math.max(...PHRASES.map((p) => p.length));
  const px0 = W / 2 - ((maxLen + 2) * cw) / 2; // prompt x, so the longest phrase is centered
  const tx = px0 + 2 * cw;

  const tagSize = 12;
  const tagW = TAGS.map((t) => t.length * tagSize * 0.6 + 22);
  let px = W / 2 - (tagW.reduce((a, b) => a + b, 0) + 10 * (TAGS.length - 1)) / 2;
  const tags = TAGS.map((t, i) => {
    const g = `<g transform="translate(${px.toFixed(1)} 244)">
      <rect width="${tagW[i].toFixed(1)}" height="26" rx="4" fill="${C.accent}" fill-opacity=".04" stroke="${C.accent}" stroke-opacity=".35"/>
      <text x="11" y="17.5" font-size="${tagSize}" fill="${C.text}" fill-opacity=".85">${esc(t)}</text></g>`;
    px += tagW[i] + 10;
    return g;
  }).join('');

  const typed = PHRASES.map(
    (p, i) => `
    <clipPath id="tc${i}"><rect x="${tx.toFixed(1)}" y="186" height="34" width="0">
      <animate attributeName="width" dur="${tl.T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${tl.keyTimes}" values="${tl.widths[i]}"/>
    </rect></clipPath>`,
  ).join('');
  const typedText = PHRASES.map(
    (p, i) => `<text x="${tx.toFixed(1)}" y="212" font-size="${typeSize}" fill="${C.text}" clip-path="url(#tc${i})">${esc(p)}</text>`,
  ).join('');

  const fonts = await fontFaces({
    400: LABEL + PHRASES.join('') + TAGS.join('') + TOPLEFT + TOPRIGHT + '>_',
    800: NAME1 + ' ' + NAME2,
  });

  // Synthwave floor grid, kept faint.
  const grid = [];
  const horizon = 232;
  for (let i = -14; i <= 14; i++) grid.push(`M${500 + i * 18} ${horizon}L${500 + i * 120} ${H}`);
  for (let k = 1; k <= 6; k++) grid.push(`M0 ${(horizon + (H - horizon) * Math.pow(k / 6, 1.8)).toFixed(1)}H${W}`);

  const name = `${NAME1} ${NAME2}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="João Gabriel Scheleder — senior full-stack engineer, agentic coding">
<style>
${fonts}
text{font-family:${FONT_STACK}}
.name{font-weight:800;letter-spacing:1px}
.ga{animation:ga 6.5s infinite steps(1)}
.gb{animation:gb 6.5s infinite steps(1)}
@keyframes ga{0%,90%,100%{opacity:0;transform:none}91%{opacity:.9;transform:translate(-4px,1px)}93%{opacity:.9;transform:translate(3px,-2px)}95%{opacity:0}}
@keyframes gb{0%,90%,100%{opacity:0;transform:none}91.5%{opacity:.6;transform:translate(4px,-1px)}94%{opacity:.6;transform:translate(-2px,2px)}96%{opacity:0}}
.scan{animation:scan 7s linear infinite}
@keyframes scan{from{transform:translateY(-80px)}to{transform:translateY(${H + 20}px)}}
.blink{animation:blink 1.05s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" fill-opacity=".025"/></pattern>
  <linearGradient id="scanbar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".85" stop-color="${C.cyan}" stop-opacity=".05"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".12"/>
  </linearGradient>
  <linearGradient id="gridfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".16"/></linearGradient>
  <clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
  ${typed}
</defs>

<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <path d="${grid.join('')}" stroke="url(#gridfade)" stroke-width="1" fill="none"/>

  <!-- top bar -->
  <circle cx="34" cy="30" r="4.5" fill="#FF5F57" fill-opacity=".85"/><circle cx="50" cy="30" r="4.5" fill="#FEBC2E" fill-opacity=".85"/><circle cx="66" cy="30" r="4.5" fill="#28C840" fill-opacity=".85"/>
  <text x="86" y="34.5" font-size="12.5" fill="${C.dim}">${TOPLEFT}</text>
  <circle class="pulse" cx="${W - 84}" cy="30" r="4" fill="${C.cyan}"/>
  <text x="${W - 72}" y="34.5" font-size="12.5" fill="${C.dim}">${TOPRIGHT}</text>
  <path d="M0 52.5H${W}" stroke="${C.line}"/>

  <!-- identity -->
  <g text-anchor="middle">
    <text x="${W / 2}" y="100" font-size="15" fill="${C.dim}">${LABEL}</text>
    <text class="name ga" x="${W / 2 - 2}" y="156" font-size="46" fill="${C.cyan}">${name}</text>
    <text class="name gb" x="${W / 2 + 2}" y="156" font-size="46" fill="${C.accent}">${name}</text>
    <text class="name" x="${W / 2}" y="156" font-size="46" fill="${C.text}">${NAME1} <tspan fill="none" stroke="${C.accent}" stroke-width="1.2">${NAME2}</tspan></text>
  </g>

  <!-- typing line -->
  <text x="${px0.toFixed(1)}" y="212" font-size="${typeSize}" fill="${C.cyan}">&gt;</text>
  ${typedText}
  <rect class="blink" x="${(tx + 1).toFixed(1)}" y="196" width="${(cw - 1).toFixed(1)}" height="21" fill="${C.cyan}" fill-opacity=".9">
    <animateTransform attributeName="transform" type="translate" dur="${tl.T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${tl.keyTimes}" values="${tl.cursor
      .split(';')
      .map((x) => `${x} 0`)
      .join(';')}"/>
  </rect>

  ${tags}

  <rect width="${W}" height="${H}" fill="url(#scanlines)"/>
  <rect class="scan" width="${W}" height="80" fill="url(#scanbar)"/>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}
