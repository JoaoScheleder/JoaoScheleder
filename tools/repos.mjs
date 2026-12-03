// The repos section: one terminal-style card per repo, its name in an ASCII
// title (figlet's "Calvin S" letters), what it is, its language and a link.
// Each card is its own SVG so the README can wrap it in a link to the repo.
//   node build.mjs repos      -> ../assets/repos/*.svg and the README block
import { readFile, writeFile } from 'node:fs/promises';
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

export const USER = 'JoaoScheleder';

/** [repo, title, what it is, language if the API cannot be reached] */
export const REPOS = [
  ['cuda', 'cuda', 'GPU kernels: memory coalescing, shared memory, reduce, scan and streams', 'C++'],
  ['vulkan_api_learning', 'vulkan', 'Vulkan from scratch: swapchain, render passes, pipelines and sync', 'C++'],
  ['golang-goroutines', 'goroutines', 'Go concurrency: channels, select, mutexes and the classic sync problems', 'Go'],
  ['subscription_service', 'subscription', 'Go web service with background workers, PostgreSQL and Redis', 'Go'],
];

// figlet "Calvin S" letters, 3 rows each.
const FONT = {
  a: ['╔═╗', '╠═╣', '╩ ╩'], b: ['╔╗ ', '╠╩╗', '╚═╝'], c: ['╔═╗', '║  ', '╚═╝'], d: ['╔╦╗', ' ║║', '═╩╝'],
  e: ['╔═╗', '║╣ ', '╚═╝'], g: ['╔═╗', '║ ╦', '╚═╝'], i: ['╦', '║', '╩'], k: ['╦╔═', '╠╩╗', '╩ ╩'],
  l: ['╦  ', '║  ', '╩═╝'], n: ['╔╗╔', '║║║', '╝╚╝'], o: ['╔═╗', '║ ║', '╚═╝'], p: ['╔═╗', '╠═╝', '╩  '],
  r: ['╦═╗', '╠╦╝', '╩╚═'], s: ['╔═╗', '╚═╗', '╚═╝'], t: ['╔╦╗', ' ║ ', ' ╩ '], u: ['╦ ╦', '║ ║', '╚═╝'],
  v: ['╦  ╦', '╚╗╔╝', ' ╚╝ '],
};

/** Which sides of its cell each box-drawing character reaches. */
const SIDES = {
  '═': 'we', '║': 'ns', '╔': 'es', '╗': 'ws', '╚': 'ne', '╝': 'nw',
  '╦': 'wes', '╩': 'wen', '╠': 'nse', '╣': 'nsw', '╬': 'nsew',
};

const figlet = (word) =>
  [0, 1, 2].map((row) => [...word].map((ch) => FONT[ch][row]).join(' '));

/**
 * Draws figlet rows as double lines: a wide stroke with a narrower stroke of
 * the background on top, so joins and corners come out clean at any size.
 */
function boxPath(rows, x0, y0, cw, ch) {
  const d = [];
  rows.forEach((row, r) =>
    [...row].forEach((c, i) => {
      const sides = SIDES[c];
      if (!sides) return;
      const cx = x0 + (i + 0.5) * cw;
      const cy = y0 + (r + 0.5) * ch;
      for (const s of sides) {
        const [ex, ey] = { n: [cx, y0 + r * ch], s: [cx, y0 + (r + 1) * ch], w: [x0 + i * cw, cy], e: [x0 + (i + 1) * cw, cy] }[s];
        d.push(`M${cx.toFixed(1)} ${cy.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`);
      }
    }),
  );
  return d.join('');
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function wrap(text, cols) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const cur = lines[lines.length - 1];
    if (cur && cur.length + 1 + word.length > cols) lines.push(word);
    else lines[lines.length - 1] = cur ? `${cur} ${word}` : word;
  }
  return lines;
}

async function language(repo, fallback) {
  try {
    const res = await fetch(`https://api.github.com/repos/${USER}/${repo}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'profile-readme' },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return (await res.json()).language ?? fallback;
  } catch {}
  return fallback;
}

const W = 490;
const H = 244;
const FS = 12.5;
const CW = FS * 0.6;
const X0 = 24;

export async function buildRepoCard([repo, title, about, fallbackLang]) {
  const lang = await language(repo, fallbackLang);
  const rows = figlet(title);
  const cols = rows[0].length;
  // title cells: as large as fits, at most 16 px wide
  const tcw = Math.min(16, (W - 2 * X0) / cols);
  const tch = tcw * 1.25;
  const ty = 62;
  const path = boxPath(rows, X0, ty, tcw, tch);
  const gap = Math.max(1.6, tcw * 0.17);

  const aboutY = ty + 3 * tch + 50;
  const aboutLines = wrap(about, Math.floor((W - 2 * X0) / CW));
  const link = `github.com/${USER}/${repo}`;
  const footY = H - 22;

  const fonts = await fontFaces({ 400: `~/repos/${repo}❯ cat README.md${about}${lang}${link} ↗●` });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(repo)}: ${esc(about)}. ${esc(lang)}.">
<style>
${fonts}
text{font-family:${FONT_STACK};font-size:${FS}px;white-space:pre}
.blink{animation:blink 1.05s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs><clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10"/></clipPath></defs>
<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="32" fill="#0E141A"/>
  <g fill="${C.dim}" fill-opacity=".55"><circle cx="20" cy="16" r="4.5"/><circle cx="36" cy="16" r="4.5"/><circle cx="52" cy="16" r="4.5"/></g>
  <text x="${W / 2}" y="20.5" fill="${C.dim}" text-anchor="middle" style="font-size:11.5px">~/repos/${esc(repo)}</text>
  <path d="M0 32.5H${W}" stroke="${C.line}"/>

  <path d="${path}" fill="none" stroke="${C.accent}" stroke-width="${(gap * 2 + 1.6).toFixed(2)}" stroke-linecap="butt" stroke-linejoin="miter"/>
  <path d="${path}" fill="none" stroke="${C.bg}" stroke-width="${(gap * 2 - 1.6).toFixed(2)}" stroke-linecap="butt" stroke-linejoin="miter"/>

  <text x="${X0}" y="${aboutY - 22}"><tspan fill="${C.dim}">❯</tspan> <tspan fill="${C.text}">cat README.md</tspan></text>
  ${aboutLines.map((l, i) => `<text x="${X0}" y="${aboutY + i * 18}" fill="${C.dim}">${esc(l)}</text>`).join('\n  ')}

  <path d="M${X0} ${footY - 18.5}H${W - X0}" stroke="${C.line}"/>
  <text x="${X0}" y="${footY}"><tspan fill="${C.text}">●</tspan> <tspan fill="${C.text}">${esc(lang)}</tspan></text>
  <text x="${W - X0}" y="${footY}" text-anchor="end" fill="${C.dim}">${esc(link)} <tspan fill="${C.text}">↗</tspan></text>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}

/** The README block: cards two per row, each a link to its repo. */
export async function writeReposBlock() {
  const cards = REPOS.map(
    ([repo, , about]) =>
      `<a href="https://github.com/${USER}/${repo}"><img src="./assets/repos/${repo}.svg" width="49%" alt="${esc(repo)}: ${esc(about)}"/></a>`,
  );
  const block = ['<p align="center">', cards[0], cards[1], '</p>', '<p align="center">', cards[2], cards[3], '</p>'].join('\n');
  const url = new URL('../README.md', import.meta.url);
  const readme = await readFile(url, 'utf8');
  const next = readme.replace(/<!-- repos:start -->[\s\S]*?<!-- repos:end -->/, `<!-- repos:start -->\n${block}\n<!-- repos:end -->`);
  if (next !== readme) await writeFile(url, next);
}
