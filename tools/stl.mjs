// ASCII STL of the JG monogram standing on a hexagonal plinth. GitHub renders
// ```stl fenced blocks as an interactive 3D viewer (drag to rotate).
import { LETTERS, triangulate } from './lib/geo.mjs';

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v) => v.map((c) => c / (Math.hypot(...v) || 1));

/** Extrudes a CCW polygon (u,v) between w0 and w1; rot maps (u,v,w) into model axes, then offset is added. */
function extrude(poly, w0, w1, rot, offset = [0, 0, 0]) {
  const tris = [];
  const place = (p) => rot(p).map((c, i) => c + offset[i]);
  const add = (a, b, c, out) => {
    const [A, B, C] = [a, b, c].map(place);
    const n = cross(sub(B, A), sub(C, A));
    tris.push(dot(n, rot(out)) >= 0 ? [A, B, C] : [A, C, B]);
  };
  for (const [i, j, k] of triangulate(poly)) {
    const [a, b, c] = [poly[i], poly[j], poly[k]];
    add([...a, w1], [...b, w1], [...c, w1], [0, 0, 1]);
    add([...a, w0], [...b, w0], [...c, w0], [0, 0, -1]);
  }
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const out = [b[1] - a[1], a[0] - b[0], 0]; // outward for CCW
    add([...a, w0], [...b, w0], [...b, w1], out);
    add([...a, w0], [...b, w1], [...a, w1], out);
  });
  return tris;
}

export function buildStl() {
  const tris = [];
  // Letters: (u,v,w) -> (x=u, y=-w, z=v+3.5) so they stand upright on the plinth.
  const upright = ([u, v, w]) => [u, -w, v];
  for (const poly of LETTERS) tris.push(...extrude(poly, -0.7, 0.7, upright, [0, 0, 3.5]));
  // Hexagonal plinth.
  const hex = Array.from({ length: 6 }, (_, i) => [7 * Math.cos((Math.PI / 3) * i), 3.2 * Math.sin((Math.PI / 3) * i)]);
  tris.push(...extrude(hex, -1, 0, (p) => p));

  const n3 = (v) => v.map((c) => +c.toFixed(3)).join(' ');
  const body = tris
    .map(([a, b, c]) => {
      const n = unit(cross(sub(b, a), sub(c, a)));
      return `facet normal ${n3(n)}\nouter loop\nvertex ${n3(a)}\nvertex ${n3(b)}\nvertex ${n3(c)}\nendloop\nendfacet`;
    })
    .join('\n');
  return `solid jg_core\n${body}\nendsolid jg_core\n`;
}
