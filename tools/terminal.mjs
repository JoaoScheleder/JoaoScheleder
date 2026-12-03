// A terminal window: `figlet` prints an ASCII "JG", then `cowsay -f dragon`
// prints a dragon that breathes fire. Text only; CSS steps through the fire frames.
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

const W = 1000;
const FS = 13; // terminal font size
const CW = FS * 0.6; // monospace advance
const LH = 17;
const X0 = 28;

const TITLE = 'jg@dev: ~';
const CMD1 = 'figlet -f ansi-shadow JG';
const CMD2 = 'cowsay -f dragon "ship it"';

// figlet, "ANSI Shadow" font
const JG = [
  '     ██╗ ██████╗ ',
  '     ██║██╔════╝ ',
  '     ██║██║  ███╗',
  '██   ██║██║   ██║',
  '╚█████╔╝╚██████╔╝',
  ' ╚════╝  ╚═════╝ ',
];

const BUBBLE = [' _________', '< ship it >', ' ---------'];

// cowsay's dragon.cow (§ stands in for a backtick)
const DRAGON = String.raw`
      \                    / \  //\
       \    |\___/|      /   \//  \\
            /0  0  \__  /    //  | \ \
           /     /  \/_/    //   |  \  \
           @_^_@'/   \/_   //    |   \   \
           //_^_/     \/_ //     |    \    \
        ( //) |        \///      |     \     \
      ( / /) _|_ /   )  //       |      \     _\
    ( // /) '/,_ _ _/  ( ; -.    |    _ _\.-~        .-~~~^-.
  (( / / )) ,-{        _      §-.|.-~-.           .~         §.
 (( // / ))  '/\      /                 ~-. _ .-~      .-~^-.  \
 (( /// ))      §.   {            }                   /      \  \
  (( / ))     .----~-.\        \-'                 .~         \  §. \^-.
             ///.----..>        \             _ -~             §.  ^-§  ^-_
               ///-._ _ _ _ _ _ _}^ - - - - ~                     ~-- ,.-~
                                                                  /.-~`
  .slice(1)
  .replaceAll('§', '`')
  .split('\n');

const OFFSET = 36; // columns of room on the left for the fire
const MOUTH_COL = OFFSET + 10;
const MOUTH_ROW = 4.5; // between the "@_^_@" and "//_^_/" rows

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fire frames: idle, a puff of smoke, then a burst that grows, roars and dies down. */
function fireFrames(n) {
  const r = rng(3);
  const frames = [];
  const firstCol = DRAGON.map((l) => l.search(/\S/));
  for (let f = 0; f < n; f++) {
    // length of the flame for this frame
    const burst = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 7, 13, 20, 27, 32, 34, 34, 34, 34, 33, 34, 30, 22, 12, 5, 0, 0][f] ?? 0;
    const cells = [];
    if (f >= 3 && f <= 8) {
      // smoke puffs drifting up-left from the nostrils
      const k = f - 3;
      cells.push({ row: 3 - Math.floor(k / 2), col: MOUTH_COL - 1 - k, ch: k < 3 ? 'o' : '°', heat: -1 });
    }
    for (let d = 1; d <= burst; d++) {
      const spread = d < 4 ? 0.5 : d < 12 ? 1.5 : 2.5;
      for (let row = Math.floor(MOUTH_ROW - spread); row <= Math.ceil(MOUTH_ROW + spread); row++) {
        const col = MOUTH_COL - d;
        if (col < 1) continue;
        if (row >= 0 && row < DRAGON.length && firstCol[row] >= 0 && col >= OFFSET + firstCol[row] - 1) continue;
        const off = Math.abs(row - MOUTH_ROW) / (spread + 0.5);
        const tip = d / Math.max(burst, 1);
        const p = (1 - off * 0.85) * (1 - Math.max(0, tip - 0.75) * 2.2);
        if (r() > p) continue;
        const heat = (1 - d / 36) * (1 - off * 0.6) + (r() - 0.5) * 0.25;
        const set = heat > 0.72 ? '#@%' : heat > 0.5 ? '*%=' : heat > 0.3 ? '=~+*' : heat > 0.15 ? '~:-' : '.·:';
        cells.push({ row, col, ch: set[Math.floor(r() * set.length)], heat });
      }
    }
    frames.push(cells);
  }
  return frames;
}

export async function buildTerminal() {
  const fire = fireFrames(28);
  const STEP = 0.11;
  const DUR = (fire.length * STEP).toFixed(2);

  // vertical layout
  let y = 76;
  const rows = [];
  const prompt = (cmd) => {
    rows.push(`<text x="${X0}" y="${y}"><tspan fill="${C.cyan}">❯</tspan> <tspan fill="${C.text}">${esc(cmd)}</tspan></text>`);
    y += LH + 6;
  };

  prompt(CMD1);
  // Draw the figlet grid as shapes: font block glyphs leave seams between rows.
  const jcw = 15, jch = 27, g = 3;
  const jgTop = y + 2;
  const blocks = [], lines = [];
  JG.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      const x0 = X0 + c * jcw, y0 = jgTop + r * jch, x1 = x0 + jcw, y1 = y0 + jch;
      const cx = x0 + jcw / 2, cy = y0 + jch / 2;
      const d = {
        '█': null,
        '═': `M${x0} ${cy - g}H${x1}M${x0} ${cy + g}H${x1}`,
        '║': `M${cx - g} ${y0}V${y1}M${cx + g} ${y0}V${y1}`,
        '╗': `M${x0} ${cy - g}H${cx + g}V${y1}M${x0} ${cy + g}H${cx - g}V${y1}`,
        '╔': `M${x1} ${cy - g}H${cx - g}V${y1}M${x1} ${cy + g}H${cx + g}V${y1}`,
        '╝': `M${x0} ${cy + g}H${cx + g}V${y0}M${x0} ${cy - g}H${cx - g}V${y0}`,
        '╚': `M${x1} ${cy + g}H${cx - g}V${y0}M${x1} ${cy - g}H${cx + g}V${y0}`,
      }[ch];
      if (ch === '█') blocks.push(`M${x0 - 0.3} ${y0 - 0.3}h${jcw + 0.6}v${jch + 0.6}h${-jcw - 0.6}z`);
      else if (d) lines.push(d);
    }),
  );
  const jg = `<path d="${blocks.join('')}" fill="url(#sweep)"/><path d="${lines.join('')}" fill="none" stroke="${C.cyan}" stroke-opacity=".55" stroke-width="1.2"/>`;
  const jgW = JG[0].length * jcw;
  y = jgTop + JG.length * jch + 34;

  prompt(CMD2);
  const bx = X0 + OFFSET * CW;
  BUBBLE.forEach((l) => {
    rows.push(`<text x="${bx}" y="${y}" fill="${C.text}">${esc(l)}</text>`);
    y += LH;
  });
  const dTop = y;
  const eyeless = DRAGON.map((l, i) => (i === 2 ? l.slice(0, 13) + ' ' + l.slice(14, 16) + ' ' + l.slice(17) : l));
  const dragon = eyeless.map((l, i) => `<text x="${bx}" y="${dTop + i * LH}">${esc(l)}</text>`).join('');
  // eyes: "0" on row 2, cols 13 and 16
  const eye = (c) => `${(bx + c * CW).toFixed(1)}`;
  const eyes = `
    <g class="eyes" fill="${C.cyan}" filter="url(#glow)"><text x="${eye(13)}" y="${dTop + 2 * LH}">0</text><text x="${eye(16)}" y="${dTop + 2 * LH}">0</text></g>
    <g class="eyes-shut" fill="${C.text}"><text x="${eye(13)}" y="${dTop + 2 * LH}">-</text><text x="${eye(16)}" y="${dTop + 2 * LH}">-</text></g>`;
  y = dTop + DRAGON.length * LH + 8;
  rows.push(`<text x="${X0}" y="${y}" fill="${C.cyan}">❯</text>`);
  const cursorY = y;
  const H = y + 30;

  const fireColor = (h) => (h < 0 ? C.dim : h > 0.6 ? '#FFFFFF' : h > 0.35 ? C.cyan : '#1E8C99');
  const fire$ = fire
    .map((cells, i) => {
      const byRow = new Map();
      for (const c of cells) (byRow.get(c.row) ?? byRow.set(c.row, []).get(c.row)).push(c);
      const texts = [...byRow.entries()]
        .map(([row, cs]) =>
          cs
            .map((c) => `<tspan x="${(X0 + c.col * CW).toFixed(1)}" fill="${fireColor(c.heat)}">${esc(c.ch)}</tspan>`)
            .join(''),
        )
        .map((t, k) => `<text y="${dTop + [...byRow.keys()][k] * LH}">${t}</text>`)
        .join('');
      return `<g class="fr" style="animation-delay:${(i * STEP).toFixed(2)}s">${texts}</g>`;
    })
    .join('');

  const fonts = await fontFaces({
    400: TITLE + CMD1 + CMD2 + BUBBLE.join('') + DRAGON.join('') + '❯0-#@%*=~+:.·°o',
  });

  const slice = (100 / fire.length).toFixed(3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Terminal: figlet prints an ASCII JG, then cowsay prints a dragon saying ship it while breathing fire">
<style>
${fonts}
text{font-family:${FONT_STACK};font-size:${FS}px;white-space:pre}
.fr{opacity:0;animation:fr ${DUR}s steps(1) infinite}
@keyframes fr{0%{opacity:1}${slice}%{opacity:0}100%{opacity:0}}
.eyes{animation:eyes 4.4s steps(1) infinite}
.eyes-shut{opacity:0;animation:shut 4.4s steps(1) infinite}
@keyframes eyes{0%,100%{opacity:1}92%{opacity:0}96%{opacity:1}}
@keyframes shut{0%,100%{opacity:0}92%{opacity:1}96%{opacity:0}}
.blink{animation:blink 1.05s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.fr{opacity:0}}
</style>
<defs>
  <linearGradient id="sweep" gradientUnits="userSpaceOnUse" x1="${X0 - 260}" y1="0" x2="${X0 + 260}" y2="0">
    <stop offset="0" stop-color="${C.text}"/><stop offset=".42" stop-color="${C.text}"/>
    <stop offset=".5" stop-color="${C.cyan}"/><stop offset=".58" stop-color="${C.text}"/><stop offset="1" stop-color="${C.text}"/>
    <animateTransform attributeName="gradientTransform" type="translate" values="-260 0;${(jgW + 260).toFixed(0)} 0;${(jgW + 260).toFixed(0)} 0" keyTimes="0;.45;1" dur="5s" repeatCount="indefinite"/>
  </linearGradient>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" fill-opacity=".02"/></pattern>
  <clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
</defs>
<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="40" fill="#0E141A"/>
  <circle cx="24" cy="20" r="5" fill="#FF5F57" fill-opacity=".85"/><circle cx="42" cy="20" r="5" fill="#FEBC2E" fill-opacity=".85"/><circle cx="60" cy="20" r="5" fill="#28C840" fill-opacity=".85"/>
  <text x="${W / 2}" y="24.5" fill="${C.dim}" text-anchor="middle" font-size="12.5">${TITLE}</text>
  <path d="M0 40.5H${W}" stroke="${C.line}"/>

  ${rows.join('\n  ')}
  ${jg}
  <g fill="${C.dim}">${dragon}</g>
  ${eyes}
  <g filter="url(#glow)">${fire$}</g>
  <rect class="blink" x="${X0 + 2 * CW}" y="${cursorY - 11}" width="${CW - 1}" height="14" fill="${C.cyan}"/>

  <rect width="${W}" height="${H}" fill="url(#scanlines)"/>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}
