// The hero is a terminal window, two panes side by side:
//   left:  `figlet` prints an ASCII "JG", then `whoami` prints who I am.
//   right: a coiled dragon that breathes fire.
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

const NAME = 'João Gabriel Scheleder';
const TITLE = 'Senior Software Engineer';
const TITLE_EXTRA = ' + AI + Cloud';
// A value may be a list of lines; the extra lines are indented under the first.
const WHOAMI = [
  ['experience', '6+ years shipping products end to end'],
  ['focus', 'AI-native engineering, harness, cloud'],
  ['ml', 'training, fine-tuning, evals, RAG, embeddings'],
  ['studying', 'Artificial Intelligence'],
  ['exploring', ['multi-agent systems, Kubernetes operators,', 'service mesh, eBPF, IaC, multi-region']],
]

// figlet, "ANSI Shadow" font
const JG = [
  '     ██╗ ██████╗ ',
  '     ██║██╔════╝ ',
  '     ██║██║  ███╗',
  '██   ██║██║   ██║',
  '╚█████╔╝╚██████╔╝',
  ' ╚════╝  ╚═════╝ ',
];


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
const MOUTH_COL = 54;
const FIRE_ANGLE = (74 * Math.PI) / 180; // below horizontal, toward the bottom right
const FLOOR_ROW = DRAGON.length - 1; // the feet: where the flame lands and splashes out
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

/** Characters by heat, hottest first. */
const charFor = (heat, r) => {
  const set = heat > 0.72 ? '#@%' : heat > 0.5 ? '*%=' : heat > 0.3 ? '=~+*' : heat > 0.15 ? '~:-' : '.·:';
  return set[Math.floor(r() * set.length)];
};

/**
 * Fire frames, one per step of the loop:
 *   idle → the flame grows from the mouth along FIRE_ANGLE → it lands on
 *   FLOOR_ROW and splashes out sideways → it dies down → embers drift up and
 *   fade. Cells are in dragon rows and columns; distances are measured in
 *   column widths so the angle holds on screen.
 */
function fireFrames(maxLen) {
  const r = rng(3);
  const [ux, uy] = [Math.cos(FIRE_ANGLE), Math.sin(FIRE_ANGLE)];
  // flame length per frame (share of maxLen), then splash width, then embers
  const flame = [0, 0, 0, 0, 0, 0, 0, 0, 0.12, 0.26, 0.42, 0.6, 0.78, 0.94, 1, 1, 1, 1, 1, 1, 0.97, 1, 0.9, 0.7, 0.45, 0.2, 0];
  const landAt = flame.findIndex((f) => f >= 1);
  const EMBER_FRAMES = 14;
  const frames = [];

  // where the flame meets the floor
  const dFloor = ((FLOOR_ROW - MOUTH_ROW) * CELL_RATIO) / uy;
  const impactCol = MOUTH_COL + ux * dFloor;

  for (let f = 0; f < flame.length; f++) {
    const burst = Math.round(flame[f] * maxLen);
    const cells = new Map();
    const put = (row, col, heat) => {
      const key = `${row},${col}`;
      if (!cells.has(key) && row >= 0 && row < DRAGON.length + 1) cells.set(key, { row, col, ch: charFor(heat, r), heat });
    };
    for (let d = 1; d <= burst; d++) {
      const spread = d < 3 ? 0.8 : d < 8 ? 2.2 : 3.4;
      for (let k = -spread; k <= spread + 1e-9; k += 0.5) {
        const x = ux * d - uy * k;
        const y = uy * d + ux * k;
        const row = Math.round(MOUTH_ROW + y / CELL_RATIO);
        if (row > FLOOR_ROW) continue; // the floor stops it
        const col = Math.round(MOUTH_COL + x);
        const off = Math.abs(k) / (spread + 0.5);
        if (r() > 1 - off * 0.8) continue;
        put(row, col, (1 - d / (maxLen + 4)) * (1 - off * 0.55) + (r() - 0.5) * 0.25);
      }
    }
    // splash: once the flame has landed it fans out along the floor
    if (f >= landAt && burst >= dFloor - 1) {
      const t = Math.min(1, (f - landAt + 1) / 5);
      const reach = 4 + t * 19;
      for (let dc = -reach; dc <= reach; dc++) {
        for (const dr of [0, -1, -2, -3]) {
          const edge = Math.abs(dc) / reach;
          if (r() > (1 - edge * 0.7) * ([0.95, 0.65, 0.32, 0.12][-dr])) continue;
          put(FLOOR_ROW + dr, Math.round(impactCol + dc), (0.75 - edge * 0.55 - Math.abs(dr) * 0.12) * flame[f] + (r() - 0.5) * 0.2);
        }
      }
    }
    frames.push([...cells.values()]);
  }

  // embers: sparks left over from the splash and the flame, rising and fading
  const sparks = Array.from({ length: 52 }, () => {
    const onFloor = r() < 0.65;
    const d = r() * dFloor;
    return {
      row: onFloor ? FLOOR_ROW - r() * 1.5 : MOUTH_ROW + (uy * d) / CELL_RATIO,
      col: onFloor ? impactCol + (r() - 0.5) * 42 : MOUTH_COL + ux * d + (r() - 0.5) * 4,
      vr: -(0.15 + r() * 0.35),
      vc: (r() - 0.5) * 0.5,
      life: 4 + Math.floor(r() * (EMBER_FRAMES - 4)),
      heat: 0.15 + r() * 0.35,
    };
  });
  for (let k = 0; k < EMBER_FRAMES; k++) {
    const cells = [];
    for (const s of sparks) {
      if (k >= s.life) continue;
      const fade = 1 - k / s.life;
      cells.push({
        row: Math.round(s.row + s.vr * k),
        col: Math.round(s.col + s.vc * k),
        ch: fade > 0.6 ? (r() < 0.5 ? '*' : '+') : fade > 0.3 ? "'" : '.',
        heat: s.heat * fade,
      });
    }
    frames.push(cells);
  }
  return frames;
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
  const valueLines = (v) => [v].flat();
  for (const [k, v] of WHOAMI) {
    valueLines(v).forEach((line, i) => {
      const key = i === 0 ? `${k}:` : '';
      rows.push(`<text x="${X0}" y="${y}"><tspan fill="${C.dim}">${esc(key.padEnd(keyCol))}</tspan><tspan fill="${C.text}">${esc(line)}</tspan></text>`);
      y += i < valueLines(v).length - 1 ? LH + 2 : LH + 7;
    });
  }
  y += 14;
  rows.push(`<text x="${X0}" y="${y}" fill="${C.dim}">❯</text>`);
  const cursorY = y;
  const leftEnd = y;
  
  // ── right pane ─────────────────────────────────────────────
  const DFS = 9.6; // the dragon is 79 columns wide: drawn smaller to fit the pane
  const DCW = DFS * 0.6;
  const DLH = 11.4;
  const dCols = Math.max(...DRAGON.map((l) => l.length));
  const DX = W - X0 - dCols * DCW;
  // No prompt of its own: the dragon is centered beside the left column.
  const dTop = Math.max(TOP - 4, (TOP + leftEnd) / 2 - (DRAGON.length * DLH) / 2 + 8);
  const dragon = DRAGON.map((l, i) => `<text x="${DX.toFixed(1)}" y="${(dTop + i * DLH).toFixed(1)}">${esc(l)}</text>`).join('');
  const rightEnd = dTop + DRAGON.length * DLH;

  const H = Math.max(leftEnd, rightEnd) + 36;

  // Fire fills the gap between the left pane's text and the jaws.
  const fire = fireFrames(Math.ceil(((FLOOR_ROW - MOUTH_ROW) * CELL_RATIO) / Math.sin(FIRE_ANGLE)) + 2);
  const STEP = 0.11;
  const DUR = (fire.length * STEP).toFixed(2);
  // white-hot at the core, red as it cools, dark red at the edges and in the embers
  const fireColor = (h) => (h > 0.62 ? '#FFFFFF' : h > 0.48 ? '#FFD2C2' : h > 0.32 ? '#FF6B57' : h > 0.18 ? '#E03A2F' : '#8F2219');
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
    400: BAR + CMD_JG + CMD_WHO + TITLE_EXTRA + WHOAMI.flat(2).join('') + ':' + DRAGON.join('') + "❯#@%*=~+:.·-'",
    800: NAME + TITLE,
  });

  const slice = (100 / fire.length).toFixed(3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Terminal: figlet prints an ASCII JG and whoami prints João Gabriel Scheleder, Senior Software Engineer + AI + Cloud, beside a coiled ASCII dragon breathing fire">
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

// Shared with linkedin.mjs, which draws the same pieces as a static banner.
export { NAME, TITLE, TITLE_EXTRA, JG, DRAGON, MOUTH_ROW, FIRE_ANGLE, FLOOR_ROW, CELL_RATIO, fireFrames };
