// The hero is a terminal window, two panes side by side:
//   left:  `figlet` prints an ASCII "JG", then `whoami` prints who I am.
//   right: `cowsay` prints a coiled dragon that breathes fire.
// Text only, white on near-black; CSS steps through the fire frames.
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

const W = 1000;
const FS = 13; // terminal font size
const CW = FS * 0.6; // JetBrains Mono advance = 600/1000 em
const LH = 17;
const X0 = 32;
const TOP = 80; // baseline of the first prompt

const BAR = 'jg@dev: ~';
const CMD_JG = 'figlet -f ansi-shadow JG';
const CMD_WHO = 'whoami';
const CMD_DRAGON = 'cowsay -f dragon "ship it"';

const NAME = 'João Gabriel Scheleder';
const TITLE = 'Senior Software Engineer';
const TITLE_EXTRA = ' + AI + Cloud';
const WHOAMI = [
  ['experience', '5+ years shipping products end to end'],
  ['focus', 'AI-native engineering, harness, cloud'],
  ['ai', 'Gemini · OpenAI · Veo'],
  ['exploring', 'multi-agent systems, Kubernetes'],
];

// figlet, "ANSI Shadow" font
const JG = [
  '     ██╗ ██████╗ ',
  '     ██║██╔════╝ ',
  '     ██║██║  ███╗',
  '██   ██║██║   ██║',
  '╚█████╔╝╚██████╔╝',
  ' ╚════╝  ╚═════╝ ',
];

const BUBBLE = [' _________', '< ship it >', ' ---------', '    /', '   /'];

// "Untitled" dragon by Darren Rion Hall (asciiart.eu/art/40eebea37ce641ea),
// kept as drawn, signature included. Coiled, head on the right facing right.
const DRAGON = [
  "                                        ..",
  "                                     ,o\"\"\"\"o",
  "                                  ,o$\"     o",
  "                               ,o$$$",
  "                             ,o$$$'",
  "                           ,o$\"o$'",
  "                         ,o$$\"$\"'",
  "                      ,o$\"$o\"$\"'",
  "                   ,oo$\"$\"$\"$\"$$`                      ,oooo$$$$$$$$oooooo.",
  "                ,o$$$\"$\"$\"$\"$\"$\"o$`..             ,$o$\"$$\"$\"'            `oo.o",
  "             ,oo$$$o\"$\"$\"$\"$  $\"$$$\"$`o        ,o$$\"o$$$o$'                 `o",
  "          ,o$\"$\"$o$\"$\"$\"$  $\"$$o$$o $$o`o   ,$$$$$o$\"$$o'                    $",
  "        ,o\"$$\"'  `$\"$o$\" o$o$o\"  $$$o$o$oo\"$$$o$\"$$\"$o\"'                     $",
  "     ,o$\"'        `\"$ \"$$o$$\" $\"$o$o$$\"$o$$o$o$o\"$\"$\"`\"\"o                   '",
  "   ,o$'          o$ `\"$\"$o \"$o$$o$$$\"$$$o\"$o$$o\"$$$    `$$",
  "  ,o'           (     `\" o$\"$o\"$o$$$\"$o$\"$\"$o$\"$$\"$ooo|  ``",
  " $\"$             `    (   `\"o$$\"$o$o$$ \"o$o\"   $o$o\"$\"$    )",
  "(  `                   `    `o$\"$$o$\" \"o$$     \"o /|\"$o\"",
  " `                           `$o$$$$\"\" o$      \"o$\\|\"$o'",
  "       Art By                 `$o\"$\"$ $ \"       `\"$\"$o$",
  "       -darren rion hall-      \"$$\"$$ \"oo         ,$\"\"$",
  "                               $\"$o$$\"\"o\"          ,o$\"$",
  "                               $$\"$$\"$ \"o           `,\",",
  "                     ,oo$oo$$$$$$\"$o$$$ \"\"o",
  "                  ,o$$\"o\"o$o$$o$$$\"$o$$oo\"oo",
  "                ,$\"oo\"$$$$o$$$$\"$$$o\"o$o\"o\"$o o",
  "               ,$$$\"\"$$o$,      `$$$$\"$$$o\"\"$o $o",
  "               $o$o$\"$,          `$o$\"$o$o\"$$o$ $$o",
  "              $$$o\"o$$           ,$$$$o$$o\"$\"$$ $o$$oo      ,",
  "              \"$o$$$ $`.        ,\"$$o$\"o$\"\"$$$$ `\"$o$$oo    `o",
  "              `$o$o$\"$o$o`.  ,.$$\"$o$$\"$$\"o$$$$   `$o$$ooo    $$ooooooo",
  "                `$o$\"$o\"$\"$$\"$$\"$\"$$o$$o\"$$o\"        `\"$o$o            `\"o",
  "                   `$$\"$\"$o$$o$\"$$\"$ $$$  $ \"           `$\"$o            `o",
  "                      `$$\"o$o\"$o\"$o$ \"  o $$$o            `$$\"o          ,$",
  "                         (\" \"\"$\"\"\"     o\"\" \"o$o             `$$ooo     ,o$$",
  "                              $$\"\"\"o   (   \"$o$$$\"o            `$o$$$o$\"$'",
  "                                ) ) )           )  ) )            ` \"'",
];
// The head faces right and down: the flame leaves the lower jaw and is
// drawn over the body below it.
const MOUTH_ROW = 23.5;
const MOUTH_COL = 53;
const FIRE_ANGLE = (62 * Math.PI) / 180; // below horizontal, toward the bottom right
const CELL_RATIO = 11.4 / 5.76; // a dragon cell is about twice as tall as it is wide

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

/**
 * Fire frames: idle, then a burst that grows, roars and dies down. The flame
 * leaves the mouth along FIRE_ANGLE and widens as it goes; cells are in dragon
 * rows and columns, measured in column widths so the angle holds on screen.
 */
function fireFrames(maxLen) {
  const r = rng(3);
  const shape = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.1, 0.22, 0.38, 0.58, 0.78, 0.94, 1, 1, 1, 1, 0.97, 1, 0.88, 0.65, 0.36, 0.15, 0, 0];
  const [ux, uy] = [Math.cos(FIRE_ANGLE), Math.sin(FIRE_ANGLE)];
  return shape.map((s) => {
    const burst = Math.round(s * maxLen);
    const cells = new Map();
    for (let d = 1; d <= burst; d++) {
      const spread = d < 3 ? 0.6 : d < 7 ? 1.8 : 3;
      for (let k = -spread; k <= spread + 1e-9; k += 0.5) {
        // along the flame by d, across it by k (perpendicular), in column widths
        const x = ux * d - uy * k;
        const y = uy * d + ux * k;
        const col = Math.round(MOUTH_COL + x);
        const row = Math.round(MOUTH_ROW + y / CELL_RATIO);
        const key = `${row},${col}`;
        if (cells.has(key) || row < 0 || row >= DRAGON.length) continue;
        const off = Math.abs(k) / (spread + 0.5);
        const tip = d / Math.max(burst, 1);
        const p = (1 - off * 0.85) * (1 - Math.max(0, tip - 0.75) * 2.2);
        if (r() > p) continue;
        const heat = (1 - d / (maxLen + 2)) * (1 - off * 0.6) + (r() - 0.5) * 0.25;
        const set = heat > 0.72 ? '#@%' : heat > 0.5 ? '*%=' : heat > 0.3 ? '=~+*' : heat > 0.15 ? '~:-' : '.·:';
        cells.set(key, { row, col, ch: set[Math.floor(r() * set.length)], heat });
      }
    }
    return [...cells.values()];
  });
}

export async function buildHero() {
  const rows = [];
  const prompt = (x, y, cmd) =>
    rows.push(`<text x="${x}" y="${y}"><tspan fill="${C.dim}">❯</tspan> <tspan fill="${C.text}">${esc(cmd)}</tspan></text>`);

  // ── left pane ──────────────────────────────────────────────
  let y = TOP;
  prompt(X0, y, CMD_JG);
  y += LH + 8;

  // Draw the figlet grid as shapes: font block glyphs leave seams between rows.
  const jcw = 17, jch = 29, g = 3.2;
  const jgTop = y - 10;
  const blocks = [], lines = [];
  JG.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      const x0 = X0 + c * jcw, y0 = jgTop + r * jch, x1 = x0 + jcw, y1 = y0 + jch;
      const cx = x0 + jcw / 2, cy = y0 + jch / 2;
      if (ch === '█') return blocks.push(`M${x0 - 0.3} ${y0 - 0.3}h${jcw + 0.6}v${jch + 0.6}h${-jcw - 0.6}z`);
      const d = {
        '═': `M${x0} ${cy - g}H${x1}M${x0} ${cy + g}H${x1}`,
        '║': `M${cx - g} ${y0}V${y1}M${cx + g} ${y0}V${y1}`,
        '╗': `M${x0} ${cy - g}H${cx + g}V${y1}M${x0} ${cy + g}H${cx - g}V${y1}`,
        '╔': `M${x1} ${cy - g}H${cx - g}V${y1}M${x1} ${cy + g}H${cx + g}V${y1}`,
        '╝': `M${x0} ${cy + g}H${cx + g}V${y0}M${x0} ${cy - g}H${cx - g}V${y0}`,
        '╚': `M${x1} ${cy + g}H${cx - g}V${y0}M${x1} ${cy - g}H${cx + g}V${y0}`,
      }[ch];
      if (d) lines.push(d);
    }),
  );
  const jg = `<path d="${blocks.join('')}" fill="${C.text}"/><path d="${lines.join('')}" fill="none" stroke="${C.dim}" stroke-width="1.2"/>`;
  y = jgTop + JG.length * jch + 44;

  prompt(X0, y, CMD_WHO);
  y += 40;
  rows.push(`<text x="${X0}" y="${y}" style="font-size:24px;font-weight:800" fill="${C.accent}">${esc(NAME)}</text>`);
  y += 32;
  rows.push(
    `<text x="${X0}" y="${y}" style="font-size:16px"><tspan style="font-weight:800" fill="${C.accent}">${esc(TITLE)}</tspan><tspan fill="${C.dim}">${esc(TITLE_EXTRA)}</tspan></text>`,
  );
  y += 40;
  const keyCol = Math.max(...WHOAMI.map(([k]) => k.length)) + 3;
  for (const [k, v] of WHOAMI) {
    rows.push(`<text x="${X0}" y="${y}"><tspan fill="${C.dim}">${esc(`${k}:`.padEnd(keyCol))}</tspan><tspan fill="${C.text}">${esc(v)}</tspan></text>`);
    y += LH + 7;
  }
  y += 14;
  rows.push(`<text x="${X0}" y="${y}" fill="${C.dim}">❯</text>`);
  const cursorY = y;
  const leftEnd = y;
  const leftWidth = Math.max(...WHOAMI.map(([, v]) => keyCol + v.length)) * CW;

  // ── right pane ─────────────────────────────────────────────
  const DFS = 9.6; // the dragon is 79 columns wide: drawn smaller to fit the pane
  const DCW = DFS * 0.6;
  const DLH = 11.4;
  const dCols = Math.max(...DRAGON.map((l) => l.length));
  const DX = W - X0 - dCols * DCW;
  prompt(DX, TOP, CMD_DRAGON);
  const dTop = TOP + LH + 14;
  const dragon = DRAGON.map((l, i) => `<text x="${DX.toFixed(1)}" y="${(dTop + i * DLH).toFixed(1)}">${esc(l)}</text>`).join('');
  // Bubble in the empty top-right corner of the art, its tail pointing at the head.
  const bx = DX + 52 * DCW;
  BUBBLE.forEach((l, i) => rows.push(`<text x="${bx.toFixed(1)}" y="${(dTop + 10 + i * LH).toFixed(1)}" fill="${C.text}">${esc(l)}</text>`));
  const rightEnd = dTop + DRAGON.length * DLH;

  const H = Math.max(leftEnd, rightEnd) + 36;

  // Fire fills the gap between the left pane's text and the jaws.
  const fire = fireFrames(18);
  const STEP = 0.11;
  const DUR = (fire.length * STEP).toFixed(2);
  const fireColor = (h) => (h < 0 ? C.dim : h > 0.6 ? '#FFFFFF' : h > 0.35 ? C.text : C.dim);
  const fire$ = fire
    .map((cells, i) => {
      const byRow = new Map();
      for (const c of cells) (byRow.get(c.row) ?? byRow.set(c.row, []).get(c.row)).push(c);
      const texts = [...byRow.entries()]
        .map(
          ([row, cs]) =>
            `<text class="d" filter="url(#glow)" y="${(dTop + row * DLH).toFixed(1)}">${cs
              .map((c) => `<tspan x="${(DX + c.col * DCW).toFixed(1)}" fill="${fireColor(c.heat)}">${esc(c.ch)}</tspan>`)
              .join('')}</text>`,
        )
        .join('');
      // The flame is drawn over the body: a patch of background behind each
      // cell hides the art underneath.
      const mask = cells
        .map((c) => `M${(DX + c.col * DCW).toFixed(1)} ${(dTop + (c.row - 0.8) * DLH).toFixed(1)}h${DCW.toFixed(2)}v${DLH.toFixed(1)}h${(-DCW).toFixed(2)}z`)
        .join('');
      return `<g class="fr" style="animation-delay:${(i * STEP).toFixed(2)}s"><path d="${mask}" fill="${C.bg}"/>${texts}</g>`;
    })
    .join('');

  const fonts = await fontFaces({
    400: BAR + CMD_JG + CMD_WHO + CMD_DRAGON + TITLE_EXTRA + WHOAMI.flat().join('') + ':' + BUBBLE.join('') + DRAGON.join('') + '❯#@%*=~+:.·-',
    800: NAME + TITLE,
  });

  const slice = (100 / fire.length).toFixed(3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Terminal: figlet prints an ASCII JG and whoami prints João Gabriel Scheleder, Senior Software Engineer + AI + Cloud, while a coiled dragon says ship it and breathes fire">
<style>
${fonts}
text{font-family:${FONT_STACK};font-size:${FS}px;white-space:pre}
.d text,text.d{font-size:${DFS}px}
.fr{opacity:0;animation:fr ${DUR}s steps(1) infinite}
@keyframes fr{0%{opacity:1}${slice}%{opacity:0}100%{opacity:0}}
.blink{animation:blink 1.05s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.fr{opacity:0}}
</style>
<defs>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" fill-opacity=".02"/></pattern>
  <clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
</defs>
<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="40" fill="#0E141A"/>
  <g fill="${C.dim}" fill-opacity=".55"><circle cx="24" cy="20" r="5"/><circle cx="42" cy="20" r="5"/><circle cx="60" cy="20" r="5"/></g>
  <text x="${W / 2}" y="24.5" fill="${C.dim}" text-anchor="middle" style="font-size:12.5px">${BAR}</text>
  <path d="M0 40.5H${W}" stroke="${C.line}"/>

  ${rows.join('\n  ')}
  ${jg}
  <g class="d" fill="${C.dim}">${dragon}</g>
  ${fire$}
  <rect class="blink" x="${X0 + 2 * CW}" y="${cursorY - 11}" width="${CW - 1}" height="14" fill="${C.text}"/>

  <rect width="${W}" height="${H}" fill="url(#scanlines)"/>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}
