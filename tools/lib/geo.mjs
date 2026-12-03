// Geometry for the "JG core": an extruded, chamfered JG monogram inside an
// icosahedron cage. Used both for the animated wireframe SVG and the STL export.

// Outlines on a unit grid, counter-clockwise, y up.
const J = [
  [0.6, 0], [3.4, 0], [4, 0.6], [4, 6.4], [3.4, 7], [1.5, 7], [1.5, 6],
  [3, 6], [3, 1], [1, 1], [1, 2], [0, 2], [0, 0.6],
];
const G = [
  [0.6, 0], [4.4, 0], [5, 0.6], [5, 3.5], [2.6, 3.5], [2.6, 2.5], [4, 2.5],
  [4, 1], [1, 1], [1, 6], [5, 6], [5, 7], [0.6, 7], [0, 6.4], [0, 0.6],
].map(([x, y]) => [x + 5.6, y]);

const CENTER = [5.3, 3.5];
const DEPTH = 1.4;

export const LETTERS = [J, G].map((poly) => poly.map(([x, y]) => [x - CENTER[0], y - CENTER[1]]));

/** Front and back rings of 3D points for each letter. */
export function monogram() {
  return LETTERS.map((poly) => ({
    poly,
    front: poly.map(([x, y]) => [x, y, DEPTH / 2]),
    back: poly.map(([x, y]) => [x, y, -DEPTH / 2]),
  }));
}

export function icosahedron(r) {
  const t = (1 + Math.sqrt(5)) / 2;
  const raw = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ];
  const n = Math.hypot(1, t);
  const verts = raw.map((v) => v.map((c) => (c / n) * r));
  const edges = [];
  const edgeLen = (2 / n) * r;
  for (let i = 0; i < verts.length; i++)
    for (let j = i + 1; j < verts.length; j++)
      if (Math.abs(dist(verts[i], verts[j]) - edgeLen) < 1e-6) edges.push([i, j]);
  return { verts, edges };
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export function rotY([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [c * x + s * z, y, -s * x + c * z];
}
export function rotX([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x, c * y - s * z, s * y + c * z];
}
/** Rodrigues rotation around a unit axis. */
export function rotAxis(p, [ux, uy, uz], a) {
  const c = Math.cos(a), s = Math.sin(a);
  const dot = ux * p[0] + uy * p[1] + uz * p[2];
  const cross = [uy * p[2] - uz * p[1], uz * p[0] - ux * p[2], ux * p[1] - uy * p[0]];
  return [0, 1, 2].map((i) => p[i] * c + cross[i] * s + [ux, uy, uz][i] * dot * (1 - c));
}

/** Ear-clipping triangulation of a simple CCW polygon. Returns index triples. */
export function triangulate(poly) {
  const idx = poly.map((_, i) => i);
  const tris = [];
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const inside = (p, a, b, c) => cross(a, b, p) > 1e-9 && cross(b, c, p) > 1e-9 && cross(c, a, p) > 1e-9;
  let guard = 0;
  while (idx.length > 3 && guard++ < 1000) {
    for (let k = 0; k < idx.length; k++) {
      const [i0, i1, i2] = [idx[(k + idx.length - 1) % idx.length], idx[k], idx[(k + 1) % idx.length]];
      const [a, b, c] = [poly[i0], poly[i1], poly[i2]];
      if (cross(a, b, c) <= 1e-9) continue; // reflex
      if (idx.some((j) => j !== i0 && j !== i1 && j !== i2 && inside(poly[j], a, b, c))) continue;
      tris.push([i0, i1, i2]);
      idx.splice(k, 1);
      break;
    }
  }
  tris.push(idx);
  return tris;
}
