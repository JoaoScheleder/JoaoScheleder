// Pre-computes a rotating 3D wireframe and emits it as SMIL-animated SVG paths.
// GitHub never runs JavaScript in a README, but SVG <animate> plays inside <img>.
import { icosahedron, monogram, rotAxis, rotX, rotY } from './geo.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;

/**
 * @param {object} o
 * @param {number} o.scale  px per model unit
 * @param {number} o.frames keyframes per loop
 * @param {number} o.dur    loop length, seconds
 * @param {string} o.main   monogram color
 * @param {string} o.cage   icosahedron color
 */
export function core3d({ scale = 22, frames = 90, dur = 18, main, cage }) {
  const D = 34; // camera distance, model units
  const project = ([x, y, z]) => {
    const k = D / (D - z);
    return [r1(x * k * scale), r1(-y * k * scale)];
  };
  const letters = monogram();
  const ico = icosahedron(8.2);
  const icoAxis = norm([1, 0.7, 0.35]);
  const R = 8.2;

  const tilt = -0.2;
  const xfMono = (p, t) => rotX(rotY(p, TAU * t), tilt);
  const xfIco = (p, t) => rotX(rotAxis(p, icoAxis, -TAU * t), tilt);

  // Per-element arrays of per-frame values.
  const tracks = new Map();
  const push = (key, attr, v) => {
    if (!tracks.has(key)) tracks.set(key, {});
    (tracks.get(key)[attr] ??= []).push(v);
  };
  const depthOpacity = (z) => Math.round((0.12 + 0.88 * Math.min(1, Math.max(0, (z + R) / (2 * R)))) * 100) / 100;

  for (let f = 0; f <= frames; f++) {
    const t = (f % frames) / frames;
    letters.forEach((L, li) => {
      const front = L.front.map((p) => xfMono(p, t));
      const back = L.back.map((p) => xfMono(p, t));
      const ring = (pts) => 'M' + pts.map((p) => project(p).join(' ')).join('L') + 'Z';
      const nz = xfMono([0, 0, 1], t)[2]; // >0: front face toward the camera
      push(`L${li}f`, 'd', ring(front));
      push(`L${li}f`, 'stroke-opacity', r1(nz > 0 ? 1 : 0.3));
      push(`L${li}f`, 'fill-opacity', nz > 0 ? 0.14 : 0.02);
      push(`L${li}b`, 'd', ring(back));
      push(`L${li}b`, 'stroke-opacity', r1(nz > 0 ? 0.3 : 1));
      push(`L${li}b`, 'fill-opacity', nz > 0 ? 0.02 : 0.14);
      push(`L${li}s`, 'd', front.map((p, i) => `M${project(p).join(' ')}L${project(back[i]).join(' ')}`).join(''));
    });
    const iv = ico.verts.map((p) => xfIco(p, t));
    ico.edges.forEach(([a, b], ei) => {
      push(`I${ei}`, 'd', `M${project(iv[a]).join(' ')}L${project(iv[b]).join(' ')}`);
      push(`I${ei}`, 'stroke-opacity', depthOpacity((iv[a][2] + iv[b][2]) / 2));
    });
    // A satellite orbiting twice per loop on a tilted ring.
    const sat = rotX(rotY([R * 1.22, 0, 0], 2 * TAU * t), tilt + 1.15);
    const [sx, sy] = project(sat);
    push('sat', 'cx', sx);
    push('sat', 'cy', sy);
    push('sat', 'opacity', depthOpacity(sat[2] * 0.8));
  }

  // Static orbit ring.
  const ringPts = [];
  for (let i = 0; i <= 96; i++) ringPts.push(project(rotX(rotY([R * 1.22, 0, 0], (TAU * i) / 96), tilt + 1.15)));
  const orbit = 'M' + ringPts.map((p) => p.join(' ')).join('L');

  const anim = (key) =>
    Object.entries(tracks.get(key))
      .map(([attr, vals]) => `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" values="${vals.join(';')}"/>`)
      .join('');
  const first = (key, attr) => tracks.get(key)[attr][0];

  const ico$ = ico.edges
    .map((_, ei) => `<path d="${first(`I${ei}`, 'd')}">${anim(`I${ei}`)}</path>`)
    .join('');
  const mono$ = letters
    .map((_, li) =>
      ['b', 's', 'f']
        .map((k) => `<path class="m${k}" d="${first(`L${li}${k}`, 'd')}">${anim(`L${li}${k}`)}</path>`)
        .join(''),
    )
    .join('');

  return `
  <g class="core">
    <path d="${orbit}" fill="none" stroke="${cage}" stroke-opacity=".22" stroke-width="1" stroke-dasharray="2 5"/>
    <g fill="none" stroke="${cage}" stroke-width="1.1" stroke-linecap="round">${ico$}</g>
    <g stroke="${main}" stroke-width="1.6" stroke-linejoin="round" fill="${main}">
      ${mono$}
    </g>
    <circle r="3.2" fill="${cage}" cx="${first('sat', 'cx')}" cy="${first('sat', 'cy')}">${anim('sat')}</circle>
  </g>`;
}

function norm(v) {
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
}
