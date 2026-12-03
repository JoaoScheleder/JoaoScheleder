// The contribution graph as a terminal panel: a year of contributions as a
// heatmap in white, a scanner sweeping across it, and the totals underneath.
// No dependencies, so the daily workflow runs it with plain `node`:
//   GITHUB_TOKEN=... PROFILE_USER=JoaoScheleder node tools/contrib.mjs
// GITHUB_TOKEN only needs to read public data; the workflow's own token does.
import { readFile, writeFile } from 'node:fs/promises';
import { C } from './palette.mjs';

const USER = process.env.PROFILE_USER ?? 'JoaoScheleder';
const TOKEN = process.env.GITHUB_TOKEN;
const FONT_STACK = `'JBM', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

async function calendar() {
  if (!TOKEN) throw new Error('GITHUB_TOKEN is required to read the contribution calendar');
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-readme' },
    body: JSON.stringify({ query: QUERY, variables: { login: USER } }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(body.errors ?? body)}`);
  return body.data.user.contributionsCollection.contributionCalendar;
}

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
// white on near-black, from an empty cell to the busiest days
const SHADE = [C.line, '#3A434D', '#6E7782', '#B4BCC5', '#F0F6FC'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function streaks(days) {
  let longest = 0, run = 0;
  for (const d of days) {
    run = d.contributionCount > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // the current streak may still be open today: start from yesterday if today is empty
  let i = days.length - 1;
  if (days[i]?.contributionCount === 0) i--;
  let current = 0;
  for (; i >= 0 && days[i].contributionCount > 0; i--) current++;
  return { longest, current };
}

const fmt = (n) => n.toLocaleString('en-US');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function renderContrib(cal) {
  const weeks = cal.weeks;
  const days = weeks.flatMap((w) => w.contributionDays);
  const { longest, current } = streaks(days);
  const best = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), days[0]);

  const W = 1000;
  const CELL = 13, GAP = 3, STEP = CELL + GAP;
  const gridW = weeks.length * STEP - GAP;
  const GX = Math.round((W - gridW) / 2) + 12;
  const GY = 112;
  const gridH = 7 * STEP - GAP;

  // cells fade in column by column, once, like output scrolling in
  const cells = weeks
    .map((w, x) =>
      w.contributionDays
        .map((d) => {
          const y = new Date(`${d.date}T00:00:00Z`).getUTCDay();
          const lvl = LEVEL[d.contributionLevel] ?? 0;
          return `<rect x="${GX + x * STEP}" y="${GY + y * STEP}" width="${CELL}" height="${CELL}" rx="2.5" fill="${SHADE[lvl]}"${lvl === 4 ? ' class="hot"' : ''}><title>${d.date}: ${d.contributionCount}</title></rect>`;
        })
        .join(''),
    )
    .map((col, x) => `<g class="in" style="animation-delay:${(0.2 + x * 0.025).toFixed(3)}s">${col}</g>`)
    .join('\n  ');

  // month labels where a month starts
  const months = [];
  let last = -1;
  weeks.forEach((w, x) => {
    const m = new Date(`${w.contributionDays[0].date}T00:00:00Z`).getUTCMonth();
    if (m !== last && x < weeks.length - 2) {
      if (last !== -1 || w.contributionDays[0].date.endsWith('-01')) months.push(`<text x="${GX + x * STEP}" y="${GY - 10}">${MONTHS[m]}</text>`);
      last = m;
    }
  });
  const dayLabels = [['Mon', 1], ['Wed', 3], ['Fri', 5]]
    .map(([l, y]) => `<text x="${GX - 10}" y="${GY + y * STEP + 10}" text-anchor="end">${l}</text>`)
    .join('');

  const SY = GY + gridH + 50;
  const stat = (x, num, label) =>
    `<text x="${x}" y="${SY}"><tspan class="num" fill="${C.accent}">${esc(num)}</tspan><tspan dx="7" fill="${C.dim}">${esc(label)}</tspan></text>`;
  // each stat takes the room its text needs, then a gap
  const items = [
    [fmt(cal.totalContributions), 'contributions'],
    [`${longest}d`, 'longest streak'],
    [`${current}d`, 'current streak'],
    [fmt(best.contributionCount), 'best day'],
  ];
  let sx = GX;
  const stats = items
    .map(([num, label]) => {
      const t = stat(sx, num, label);
      sx += num.length * 13.2 + 7 + label.length * 7.2 + 34;
      return t;
    })
    .join('');

  const H = SY + 40;
  const cmd = `git log --author=${USER} --since="1 year ago" | heatmap`;
  const LX = GX + gridW - 5 * STEP - 28; // legend start, right end of the stats row
  const legend = SHADE.map((s, i) => `<rect x="${LX + i * STEP}" y="${SY - 10}" width="10" height="10" rx="2" fill="${s}"/>`).join('');
  const css = cal.fontCss ?? '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${fmt(cal.totalContributions)} contributions in the last year; longest streak ${longest} days; current streak ${current} days; best day ${best.contributionCount}">
<style>
${css}
text{font-family:${FONT_STACK};font-size:12px;fill:${C.dim};white-space:pre}
.num{font-weight:800;font-size:22px}
.in{opacity:0;animation:in .5s ease-out forwards}
@keyframes in{from{opacity:0}to{opacity:1}}
.hot{animation:hot 3s ease-in-out infinite}
@keyframes hot{50%{opacity:.55}}
.scan{animation:scan 9s linear infinite}
@keyframes scan{0%{transform:translateX(-80px)}70%,100%{transform:translateX(${gridW + 40}px)}}
.blink{animation:blink 1.05s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.in{opacity:1}}
</style>
<defs>
  <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity=".10"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/>
  </linearGradient>
  <clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
  <clipPath id="grid"><rect x="${GX - 2}" y="${GY - 2}" width="${gridW + 4}" height="${gridH + 4}"/></clipPath>
</defs>
<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="40" fill="#0E141A"/>
  <g fill="${C.dim}" fill-opacity=".55"><circle cx="24" cy="20" r="5"/><circle cx="42" cy="20" r="5"/><circle cx="60" cy="20" r="5"/></g>
  <text x="${W / 2}" y="24.5" text-anchor="middle" style="font-size:12.5px">jg@dev: ~/contrib</text>
  <path d="M0 40.5H${W}" stroke="${C.line}"/>

  <text x="${GX - 34}" y="70"><tspan>❯</tspan> <tspan fill="${C.text}">${esc(cmd)}</tspan></text>
  <rect class="blink" x="${(GX - 34 + (cmd.length + 3) * 7.2).toFixed(1)}" y="60" width="7" height="13" fill="${C.text}"/>

  ${months.join('')}
  ${dayLabels}
  ${cells}
  <g clip-path="url(#grid)"><rect class="scan" x="${GX - 40}" y="${GY - 2}" width="40" height="${gridH + 4}" fill="url(#beam)"/></g>
  <text x="${LX - 8}" y="${SY}" text-anchor="end">less</text>${legend}<text x="${LX + 5 * STEP - 2}" y="${SY}">more</text>
  <path d="M${GX} ${SY - 28.5}H${GX + gridW}" stroke="${C.line}"/>
  ${stats}
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cal = await calendar();
  cal.fontCss = await readFile(new URL('./lib/jbm-ascii.css', import.meta.url), 'utf8');
  const svg = renderContrib(cal);
  await writeFile(new URL('../assets/contrib.svg', import.meta.url), svg);
  console.log(`contrib.svg ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB, ${cal.totalContributions} contributions`);
}
