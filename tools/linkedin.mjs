// A LinkedIn banner (1584 x 396) in the hero's style: the figlet JG, name and
// title, one short line, and the dragon with its fire frozen at full splash.
// LinkedIn puts the profile photo over the bottom-left corner, so that corner
// stays empty: the JG sits above it and the text starts to its right.
//   node build.mjs linkedin   -> ../assets/linkedin-banner.svg
// then render the PNG to upload (see tools/README.md).
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';
import { CELL_RATIO, DRAGON, FIRE_ANGLE, FLOOR_ROW, fireFrames, JG, MOUTH_ROW, NAME, TITLE, TITLE_EXTRA } from './hero.mjs';

const W = 1584;
const H = 396;
const TAGLINE = 'AI agents · harness · cloud infrastructure';
const PROMPT = 'whoami';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function figletJG(x, y, cw, ch, g) {
  const blocks = [], lines = [];
  JG.forEach((row, r) =>
    [...row].forEach((c, i) => {
      const x0 = x + i * cw, y0 = y + r * ch, x1 = x0 + cw, y1 = y0 + ch;
      const cx = x0 + cw / 2, cy = y0 + ch / 2;
      if (c === '█') return blocks.push(`M${x0 - 0.3} ${y0 - 0.3}h${cw + 0.6}v${ch + 0.6}h${-cw - 0.6}z`);
      const d = {
        '═': `M${x0} ${cy - g}H${x1}M${x0} ${cy + g}H${x1}`,
        '║': `M${cx - g} ${y0}V${y1}M${cx + g} ${y0}V${y1}`,
        '╗': `M${x0} ${cy - g}H${cx + g}V${y1}M${x0} ${cy + g}H${cx - g}V${y1}`,
        '╔': `M${x1} ${cy - g}H${cx - g}V${y1}M${x1} ${cy + g}H${cx + g}V${y1}`,
        '╝': `M${x0} ${cy + g}H${cx + g}V${y0}M${x0} ${cy - g}H${cx - g}V${y0}`,
        '╚': `M${x1} ${cy + g}H${cx - g}V${y0}M${x1} ${cy - g}H${cx + g}V${y0}`,
      }[c];
      if (d) lines.push(d);
    }),
  );
  return `<path d="${blocks.join('')}" fill="${C.text}"/><path d="${lines.join('')}" fill="none" stroke="${C.dim}" stroke-width="1.3"/>`;
}

export async function buildLinkedin() {
  // dragon: same cell proportions as the hero so the fire geometry holds
  const DFS = 8.3;
  const DCW = DFS * 0.6;
  const DLH = DCW * CELL_RATIO;
  const dCols = Math.max(...DRAGON.map((l) => l.length));
  const DX = W - 40 - dCols * DCW;
  const dTop = (H - DRAGON.length * DLH) / 2 + DLH * 0.7; // full height: no title bar
  const dragon = DRAGON.map((l, i) => `<text x="${DX.toFixed(1)}" y="${(dTop + i * DLH).toFixed(1)}">${esc(l)}</text>`).join('');

  // fire, frozen on the frame where the splash is widest
  const frames = fireFrames(Math.ceil(((FLOOR_ROW - MOUTH_ROW) * CELL_RATIO) / Math.sin(FIRE_ANGLE)) + 2);
  const cells = frames.slice(0, 27).reduce((a, f) => (f.length > a.length ? f : a), []);
  const fireColor = (h) => (h > 0.62 ? '#FFFFFF' : h > 0.48 ? '#FFD2C2' : h > 0.32 ? '#FF6B57' : h > 0.18 ? '#E03A2F' : '#8F2219');
  const mask = cells.map((c) => `M${(DX + c.col * DCW).toFixed(1)} ${(dTop + (c.row - 0.8) * DLH).toFixed(1)}h${DCW.toFixed(2)}v${DLH.toFixed(1)}h${(-DCW).toFixed(2)}z`).join('');
  const fire = cells
    .map((c) => `<text x="${(DX + c.col * DCW).toFixed(1)}" y="${(dTop + c.row * DLH).toFixed(1)}" fill="${fireColor(c.heat)}">${esc(c.ch)}</text>`)
    .join('');

  // left: JG above where the photo sits, text to its right
  const jg = figletJG(64, 74, 14, 24, 2.8);
  const TX = 368;

  const fonts = await fontFaces({
    400: TAGLINE + PROMPT + TITLE_EXTRA + '❯' + DRAGON.join('') + '#@%*=~+:.·-',
    800: NAME + TITLE,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<style>
${fonts}
text{font-family:${FONT_STACK};white-space:pre}
.d text{font-size:${DFS}px}
</style>
<defs>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" fill-opacity=".02"/></pattern>
</defs>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<g fill="${C.dim}" fill-opacity=".55"><circle cx="30" cy="28" r="5.5"/><circle cx="50" cy="28" r="5.5"/><circle cx="70" cy="28" r="5.5"/></g>

${jg}

<text x="${TX}" y="112" style="font-size:17px"><tspan fill="${C.dim}">❯</tspan> <tspan fill="${C.text}">${PROMPT}</tspan></text>
<text x="${TX}" y="176" fill="${C.accent}" style="font-size:50px;font-weight:800">${esc(NAME)}</text>
<text x="${TX}" y="226" style="font-size:26px"><tspan fill="${C.accent}" style="font-weight:800">${esc(TITLE)}</tspan><tspan fill="${C.dim}">${esc(TITLE_EXTRA)}</tspan></text>
<text x="${TX}" y="272" fill="${C.dim}" style="font-size:18px">${esc(TAGLINE)}</text>
<text x="${TX}" y="326" style="font-size:17px" fill="${C.dim}">❯</text>
<rect x="${TX + 21}" y="312" width="9" height="17" fill="${C.text}"/>

<g class="d" fill="${C.dim}">${dragon}</g>
<path d="${mask}" fill="${C.bg}"/>
<g class="d" filter="url(#glow)">${fire}</g>

<rect width="${W}" height="${H}" fill="url(#scanlines)"/>
</svg>
`;
}
