// "late-night session": a dev in a hoodie at the desk, a cat, a guitar, rain on a
// cyberpunk skyline. Hand-built SVG shapes; CSS and SMIL do the motion.
import { FONT_STACK, fontFaces } from './lib/font.mjs';
import { C } from './palette.mjs';

const W = 1000;
const H = 440;
const FLOOR = 380;

const HUD_TL = '// 02:47 · late-night build session';
const HUD_BL = 'agents: 3 running · tests: passing';
const HUD_TR = 'lofi';
const SCREEN_TITLE = 'agent://session';

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (v) => +v.toFixed(1);

// ── window: skyline + rain ────────────────────────────────────────────────
function cityWindow() {
  const r = rng(7);
  const X0 = 50, X1 = 300, Y0 = 50, Y1 = 250;
  const far = [], near = [], lit = [];
  for (let x = X0 - 10; x < X1; ) {
    const w = 14 + r() * 18, h = 70 + r() * 90;
    far.push(`<rect x="${f1(x)}" y="${f1(Y1 - h)}" width="${f1(w)}" height="${f1(h)}"/>`);
    x += w + 2;
  }
  for (let x = X0 - 6; x < X1; ) {
    const w = 20 + r() * 26, h = 40 + r() * 80;
    near.push(`<rect x="${f1(x)}" y="${f1(Y1 - h)}" width="${f1(w)}" height="${f1(h)}"/>`);
    for (let wy = Y1 - h + 6; wy < Y1 - 6; wy += 7)
      for (let wx = x + 4; wx < x + w - 4; wx += 6)
        if (r() < 0.16) {
          const col = r() < 0.6 ? C.cyan : C.accent;
          const cls = r() < 0.12 ? ' class="flk"' : '';
          lit.push(`<rect${cls} x="${f1(wx)}" y="${f1(wy)}" width="2.4" height="3" fill="${col}" fill-opacity="${f1(0.25 + r() * 0.5)}"/>`);
        }
    x += w + 3;
  }
  const rain = [];
  for (let i = 0; i < 120; i++) {
    const x = X0 + r() * (X1 - X0 + 30), y = Y0 + r() * (Y1 - Y0 + 200), l = 8 + r() * 10;
    rain.push(`M${f1(x)} ${f1(y)}l-3 ${f1(l)}`);
  }
  return `
  <g clip-path="url(#win)">
    <rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="url(#sky)"/>
    <circle cx="245" cy="92" r="16" fill="${C.cyan}" fill-opacity=".08"/>
    <circle cx="245" cy="92" r="9" fill="#cfefff" fill-opacity=".18"/>
    <g fill="#0b1b26">${far.join('')}</g>
    <g fill="#07121a">${near.join('')}</g>
    <g>${lit.join('')}</g>
    <rect class="flk2" x="132" y="150" width="3" height="40" fill="${C.cyan}" fill-opacity=".8" filter="url(#glow)"/>
    <circle r="1.6" fill="${C.accent}" class="blink"><animateMotion dur="16s" repeatCount="indefinite" path="M30 96 C120 80 220 104 330 86"/></circle>
    <path class="rain" d="${rain.join('')}" stroke="#9fdcff" stroke-opacity=".35" stroke-width="1"/>
  </g>
  <rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="none" stroke="#18222b" stroke-width="8"/>
  <path d="M175 ${Y0}V${Y1}M${X0} 150H${X1}" stroke="#18222b" stroke-width="5"/>
  <rect x="40" y="${Y1}" width="${X1 - X0 + 20}" height="8" rx="2" fill="#121a21"/>
  <!-- tiny plant on the sill -->
  <path d="M76 250l3-14h16l3 14z" fill="#141c23"/>
  <path d="M87 236c-2-10-10-14-14-12M87 236c1-12 8-17 13-15M87 236c0-9-1-15 0-20" stroke="#2c4a50" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
}

// ── monitor contents: scrolling code + agent task list ─────────────────────
function screen() {
  const r = rng(42);
  const lines = [];
  const LH = 7, N = 26;
  const palette = [C.accent, C.cyan, '#7D8590', '#c9d1d9', '#c9d1d9'];
  for (let i = 0; i < N; i++) {
    let x = 552 + Math.floor(r() * 4) * 6;
    const y = 182 + i * LH;
    const toks = 1 + Math.floor(r() * 4);
    for (let t = 0; t < toks && x < 650; t++) {
      const w = Math.min(6 + r() * 24, 652 - x);
      lines.push(`<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="3" rx="1" fill="${palette[Math.floor(r() * palette.length)]}" fill-opacity=".75"/>`);
      x += w + 3;
    }
  }
  const block = lines.join('');
  const tasks = [];
  for (let i = 0; i < 5; i++) {
    const y = 184 + i * 15;
    const t = ((i + 1) * 1.6) / 10;
    tasks.push(`
      <rect x="663" y="${y}" width="6" height="6" rx="1" fill="none" stroke="#7D8590" stroke-opacity=".7"/>
      <rect x="664.5" y="${y + 1.5}" width="3" height="3" fill="${C.accent}" opacity="0"><animate attributeName="opacity" dur="10s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;${t.toFixed(2)};1" values="0;1;1"/></rect>
      <rect x="674" y="${y + 1.5}" width="${20 + ((i * 13) % 30)}" height="3" rx="1" fill="#c9d1d9" fill-opacity=".55"/>`);
  }
  return `
  <g clip-path="url(#scr)">
    <rect x="546" y="166" width="188" height="110" fill="#060d14"/>
    <g class="scroll">${block}<g transform="translate(0 ${N * LH})">${block}</g></g>
    <rect x="546" y="166" width="188" height="12" fill="#0a131b"/>
    <circle cx="552" cy="172" r="1.6" fill="#FF5F57"/><circle cx="557.5" cy="172" r="1.6" fill="#FEBC2E"/><circle cx="563" cy="172" r="1.6" fill="#28C840"/>
    <text x="640" y="174.3" font-size="6.5" fill="${C.dim}" text-anchor="middle">${SCREEN_TITLE}</text>
    <rect x="657" y="178" width="77" height="98" fill="#071019"/>
    <path d="M657 178V276" stroke="${C.accent}" stroke-opacity=".25"/>
    ${tasks.join('')}
    <rect x="663" y="263" width="64" height="3" rx="1.5" fill="#7D8590" fill-opacity=".25"/>
    <rect x="663" y="263" width="0" height="3" rx="1.5" fill="${C.accent}"><animate attributeName="width" dur="10s" repeatCount="indefinite" values="0;64;64" keyTimes="0;.8;1"/></rect>
    <rect x="546" y="266" width="111" height="10" fill="#060d14"/>
    <text x="551" y="273.5" font-size="7" fill="${C.accent}">&gt;</text>
    <rect class="blink" x="558" y="267.5" width="4" height="6.5" fill="${C.accent}"/>
  </g>`;
}

export async function buildScene() {
  const fonts = await fontFaces({ 400: HUD_TL + HUD_BL + HUD_TR + SCREEN_TITLE + '>' });
  const eq = [0, 1, 2, 3, 4]
    .map((i) => `<rect class="eq" style="animation-delay:-${(i * 0.37).toFixed(2)}s;animation-duration:${(0.7 + (i % 3) * 0.23).toFixed(2)}s" x="${W - 66 + i * 6}" y="20" width="3.5" height="14" rx="1" fill="${C.accent}"/>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Animated illustration: a developer in a hoodie coding at night next to a cat and a guitar, rain on a neon city outside the window">
<style>
${fonts}
text{font-family:${FONT_STACK}}
.blink{animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.flk{animation:flk 4.3s steps(1) infinite}
.flk2{animation:flk 6.1s steps(1) infinite}
@keyframes flk{0%,100%{opacity:1}43%{opacity:.2}46%{opacity:1}71%{opacity:.4}73%{opacity:1}}
.neon{animation:neon 7s steps(1) infinite}
@keyframes neon{0%,100%{opacity:1}62%{opacity:.35}63%{opacity:1}64.5%{opacity:.5}66%{opacity:1}}
.rain{animation:rain .9s linear infinite}
@keyframes rain{from{transform:translate(0,-200px)}to{transform:translate(-30px,0)}}
.scroll{animation:scroll 16s linear infinite}
@keyframes scroll{from{transform:translateY(0)}to{transform:translateY(-182px)}}
.glowp{animation:glowp 5s ease-in-out infinite}
@keyframes glowp{50%{opacity:.75}}
.steam{animation:steam 3.2s ease-out infinite;opacity:0}
@keyframes steam{0%{opacity:0;transform:translateY(4px)}30%{opacity:.5}100%{opacity:0;transform:translateY(-16px)}}
.eq{transform-box:fill-box;transform-origin:50% 100%;animation:eq .8s ease-in-out infinite alternate}
@keyframes eq{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
.led{animation:glowp 2.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1117"/><stop offset="1" stop-color="#070a0e"/></linearGradient>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050d14"/><stop offset="1" stop-color="#0c2430"/></linearGradient>
  <linearGradient id="rimR" x1="0" y1="0" x2="1" y2="0"><stop offset=".55" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".8"/></linearGradient>
  <linearGradient id="rimL" x1="1" y1="0" x2="0" y2="0"><stop offset=".5" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".7"/></linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1a10"/><stop offset="1" stop-color="#0e0906"/></linearGradient>
  <linearGradient id="rgb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.accent}"/></linearGradient>
  <radialGradient id="screenglow"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".13"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity=".04"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
  <radialGradient id="underglow"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".18"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
  <radialGradient id="vignette" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
  <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" fill-opacity=".02"/></pattern>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="bloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <clipPath id="win"><rect x="50" y="50" width="250" height="200"/></clipPath>
  <clipPath id="scr"><rect x="546" y="166" width="188" height="110"/></clipPath>
  <clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
</defs>

<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="url(#wall)"/>
  ${cityWindow()}

  <!-- neon sign -->
  <g transform="translate(880 92)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g class="neon">
      <path d="M-24-16L-40 0L-24 16M-6 20L6-20M24-16L40 0L24 16" stroke="${C.accent}" stroke-width="10" stroke-opacity=".35" filter="url(#bloom)"/>
      <path d="M-24-16L-40 0L-24 16M-6 20L6-20M24-16L40 0L24 16" stroke="${C.accent}" stroke-width="4" filter="url(#glow)"/>
      <path d="M-24-16L-40 0L-24 16M-6 20L6-20M24-16L40 0L24 16" stroke="#eaffe0" stroke-width="1.2"/>
    </g>
  </g>

  <ellipse class="glowp" cx="640" cy="230" rx="330" ry="200" fill="url(#screenglow)"/>
  <ellipse class="glowp" cx="645" cy="322" rx="230" ry="34" fill="url(#underglow)"/>

  <!-- floor -->
  <rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#05080b"/>
  <path d="M0 ${FLOOR}H${W}" stroke="${C.cyan}" stroke-opacity=".12"/>
  <ellipse cx="645" cy="${FLOOR + 6}" rx="220" ry="8" fill="${C.cyan}" fill-opacity=".06" filter="url(#bloom)"/>

  <!-- guitar leaning on the wall -->
  <g transform="translate(918 ${FLOOR}) rotate(-12)">
    <path d="M0-4C30-4 40-30 34-52C30-64 22-68 24-78C28-94 22-118 0-120C-22-118-28-94-24-78C-22-68-30-64-34-52C-40-30-30-4 0-4Z" fill="url(#wood)" stroke="url(#rimL)" stroke-width="1.6"/>
    <path d="M0-12C24-12 31-32 27-50C24-61 16-66 18-77C21-92 16-110 0-112C-16-110-21-92-18-77C-16-66-24-61-27-50C-31-32-24-12 0-12Z" fill="none" stroke="#000" stroke-opacity=".35"/>
    <circle cy="-80" r="9" fill="#050302"/>
    <circle cy="-80" r="11.5" fill="none" stroke="${C.accent}" stroke-opacity=".45" stroke-width="1.2"/>
    <rect x="-12" y="-36" width="24" height="5" rx="1.5" fill="#050302"/>
    <rect x="-4.5" y="-212" width="9" height="102" fill="#140d08" stroke="url(#rimL)" stroke-width=".8"/>
    <path d="M-4.5-200h9M-4.5-188h9M-4.5-177h9M-4.5-167h9M-4.5-158h9M-4.5-150h9M-4.5-143h9" stroke="#8b949e" stroke-opacity=".35" stroke-width=".6"/>
    <path d="M-6.5-232h13l-2 21h-9z" fill="#140d08" stroke="url(#rimL)" stroke-width=".8"/>
    <g fill="#8b949e" fill-opacity=".6"><circle cx="-8.5" cy="-227" r="1.6"/><circle cx="-8.5" cy="-221" r="1.6"/><circle cx="-8.5" cy="-215" r="1.6"/><circle cx="8.5" cy="-227" r="1.6"/><circle cx="8.5" cy="-221" r="1.6"/><circle cx="8.5" cy="-215" r="1.6"/></g>
    <path d="M-3-33V-212M-1.8-33V-212M-.6-33V-212M.6-33V-212M1.8-33V-212M3-33V-212" stroke="#cfd8e0" stroke-width=".35" stroke-opacity=".5">
      <animate attributeName="stroke-opacity" dur="3s" repeatCount="indefinite" values=".35;.7;.35"/>
    </path>
  </g>

  <!-- chair -->
  <g fill="#0c1116" stroke="#1a232b" stroke-width="1.2">
    <path d="M312 196Q310 184 322 184H334Q344 184 342 196L338 318H316Z"/>
    <rect x="310" y="314" width="110" height="11" rx="4"/>
    <rect x="362" y="325" width="8" height="34"/>
    <path d="M326 362H406" stroke-width="5" stroke-linecap="round"/>
    <circle cx="330" cy="370" r="5"/><circle cx="402" cy="370" r="5"/><circle cx="366" cy="372" r="5"/>
  </g>

  <!-- dev: legs, far arm, torso, head -->
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M380 316L458 314" stroke="#1a222a" stroke-width="25"/>
    <path d="M458 314L466 370" stroke="#1a222a" stroke-width="18"/>
    <path d="M380 316L458 314" stroke="#121920" stroke-width="22"/>
    <path d="M458 314L466 370" stroke="#121920" stroke-width="15"/>
    <path d="M470 330L474 366" stroke="${C.cyan}" stroke-opacity=".25" stroke-width="1"/>
    <path d="M462 374L492 377" stroke="#1a232a" stroke-width="10"/>
    <path d="M462 379L494 381" stroke="${C.accent}" stroke-opacity=".3" stroke-width="1.5"/>
    <path d="M414 226L446 272L508 290" stroke="#0d1318" stroke-width="16"/>
  </g>
  <path d="M372 206C352 222 344 262 350 318L420 320C426 290 430 252 422 222C416 208 396 200 372 206Z" fill="#11171d" stroke="url(#rimR)" stroke-width="1.6"/>
  <path d="M378 298Q400 291 418 296" stroke="${C.cyan}" stroke-opacity=".18" fill="none"/>
  <g>
    <animateTransform attributeName="transform" type="rotate" dur=".8s" repeatCount="indefinite" values="0 400 212;2.2 400 212;0 400 212"/>
    <path d="M380 208C370 186 378 152 406 148C430 145 446 162 444 186C443 198 436 208 426 214Z" fill="#11171d" stroke="url(#rimR)" stroke-width="1.6"/>
    <path d="M428 164C441 168 446 184 440 198C436 205 428 204 425 198C428 186 428 175 428 164Z" fill="#0d181d" stroke="${C.cyan}" stroke-opacity=".55" stroke-width="1"/>
    <path d="M422 210L424 232M428 209L431 230" stroke="#8b949e" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M396 172C392 140 432 134 438 158" stroke="#1b252d" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="405" cy="178" rx="8" ry="11" fill="#141c22" stroke="#26313a"/>
    <circle class="led" cx="405" cy="178" r="2" fill="${C.cyan}"/>
  </g>

  <!-- desk -->
  <rect x="452" y="310" width="10" height="${FLOOR - 310}" fill="#0b1015"/>
  <rect x="832" y="310" width="10" height="${FLOOR - 310}" fill="#0b1015"/>
  <rect x="440" y="300" width="414" height="10" rx="2" fill="#0f151b"/>
  <path d="M440 300.5H854" stroke="${C.cyan}" stroke-opacity=".3"/>
  <path class="led" d="M446 311.5H848" stroke="${C.cyan}" stroke-width="1.5" stroke-opacity=".8"/>

  <!-- keyboard -->
  <rect x="466" y="294" width="84" height="6" rx="1.5" fill="#10171c" stroke="#1f2a33"/>
  <path d="M469 294.5H547" stroke="url(#rgb)" stroke-opacity=".7"/>

  <!-- monitor -->
  <rect x="634" y="282" width="12" height="14" fill="#0e1419"/>
  <rect x="606" y="296" width="68" height="4" rx="1.5" fill="#0e1419"/>
  <rect x="540" y="160" width="200" height="122" rx="5" fill="#0a0d10" stroke="#1d2730"/>
  ${screen()}

  <!-- near arm + typing hands -->
  <path d="M398 226L428 276L482 291" stroke="#141b21" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="M432 279L480 292" stroke="${C.cyan}" stroke-opacity=".35" stroke-width="1" fill="none"/>
  <ellipse cx="492" cy="291" rx="7" ry="3.6" fill="#1c272c"><animateTransform attributeName="transform" type="translate" dur=".34s" repeatCount="indefinite" values="0 0;0 -2.2;0 0;0 0"/></ellipse>
  <ellipse cx="515" cy="292" rx="7" ry="3.6" fill="#17201f"><animateTransform attributeName="transform" type="translate" dur=".34s" begin="-.17s" repeatCount="indefinite" values="0 0;0 -2.2;0 0;0 0"/></ellipse>

  <!-- coffee -->
  <rect x="758" y="282" width="18" height="18" rx="2.5" fill="#141c22" stroke="#26313a"/>
  <path d="M776 286C784 286 784 296 776 296" fill="none" stroke="#26313a" stroke-width="2.2"/>
  <path d="M763 289h8" stroke="${C.accent}" stroke-opacity=".6"/>
  <g fill="none" stroke="#c9d1d9" stroke-width="1.4" stroke-linecap="round">
    <path class="steam" d="M763 277c-3-4 3-7 0-11"/>
    <path class="steam" style="animation-delay:1.1s" d="M769 277c3-4-3-7 0-11"/>
    <path class="steam" style="animation-delay:2.1s" d="M766 276c-3-4 3-7 0-11"/>
  </g>

  <!-- cat -->
  <g>
    <path d="M838 298C858 302 868 288 862 270" stroke="#06090c" stroke-width="5" stroke-linecap="round" fill="none">
      <animateTransform attributeName="transform" type="rotate" dur="4s" repeatCount="indefinite" values="0 838 298;9 838 298;0 838 298;-4 838 298;0 838 298"/>
    </path>
    <path d="M800 300L800 266C799 257 802 250 809 248C826 247 841 262 843 284C844 294 840 300 832 300Z" fill="#06090c" stroke="url(#rimL)" stroke-width="1.4"/>
    <g fill="#06090c" stroke="url(#rimL)" stroke-width="1.4">
      <path d="M797 232L799 216L808 228Z"/>
      <path d="M809 227L817 214L820 232Z"><animateTransform attributeName="transform" type="rotate" dur="6s" repeatCount="indefinite" values="0 814 229;0 814 229;12 814 229;0 814 229" keyTimes="0;.85;.9;1"/></path>
      <ellipse cx="807" cy="239" rx="13" ry="11.5"/>
    </g>
    <ellipse cx="796" cy="242" rx="5.5" ry="4.5" fill="#06090c"/>
    <path d="M794 243l-12-2M794 245l-12 2" stroke="#c9d1d9" stroke-opacity=".3" stroke-width=".7"/>
    <ellipse cx="800.5" cy="237" rx="2.3" ry="1.7" fill="${C.cyan}" filter="url(#glow)">
      <animate attributeName="ry" dur="5s" repeatCount="indefinite" values="1.7;1.7;.2;1.7" keyTimes="0;.9;.94;1"/>
    </ellipse>
  </g>

  <!-- HUD -->
  <text x="26" y="32" font-size="12" fill="${C.dim}">${HUD_TL}</text>
  <text x="${W - 76}" y="32" font-size="12" fill="${C.dim}" text-anchor="end">${HUD_TR}</text>
  ${eq}
  <circle class="led" cx="30" cy="${H - 22}" r="3.5" fill="${C.accent}"/>
  <text x="42" y="${H - 18}" font-size="11.5" fill="${C.dim}">${HUD_BL}</text>

  <rect width="${W}" height="${H}" fill="url(#scanlines)"/>
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${C.line}" stroke-width="1.5"/>
</svg>
`;
}
