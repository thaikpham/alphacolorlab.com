// Bộ dựng low poly: khối 3D ít mặt, tô phẳng theo hướng sáng, xuất đa giác SVG.
// Trục: x phải, y lên, z về phía người xem. Phép chiếu song song. Thứ tự vẽ bằng cây BSP nên khối cắt nhau vẫn đúng.

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mid = (ps) => ps.reduce((s, p) => [s[0] + p[0] / ps.length, s[1] + p[1] / ps.length, s[2] + p[2] / ps.length], [0, 0, 0]);
export const normal = (p) => { let s = [0, 0, 0]; for (let i = 1; i < p.length - 1; i++) { const c = cross(sub(p[i], p[0]), sub(p[i + 1], p[0])); s = [s[0] + c[0], s[1] + c[1], s[2] + c[2]]; } return norm(s); };
export function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

/* ---------- Khối: { c: màu, f: [đa giác], two: hai mặt } ---------- */

/** Mặt cong bốn đỉnh thì cắt thành hai tam giác; phẳng thì giữ nguyên. */
const quad = (a, b, c, d, flip) => {
  const m = normal([a, b, c]);
  if (Math.abs(dot(m, sub(d, a))) < 0.01) return [[a, b, c, d]];
  return flip ? [[a, b, d], [b, c, d]] : [[a, b, c], [a, c, d]];
};
/** Quay mọi mặt ra ngoài so với tâm khối (khối lồi). */
const out = (c, f) => { const o = mid(f.flat()); return { c, f: f.filter((p) => p.length > 2).map((p) => (dot(normal(p), sub(mid(p), o)) < 0 ? [...p].reverse() : p)) }; };
/** Nối các vòng điểm (cùng số điểm) thành thân, bịt hai đầu. */
export function loft(c, rings, { cap = true } = {}) {
  const f = [], k = rings[0].length;
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < k; j++) { const q = (j + 1) % k; f.push(...quad(rings[i][j], rings[i][q], rings[i + 1][q], rings[i + 1][j], (i + j) % 2)); }
  if (cap) f.push([...rings[0]], [...rings[rings.length - 1]]);
  return out(c, f);
}
/** Vòng tròn k cạnh nằm ngang ở độ cao y. */
export const ring = (y, r, k = 6, { x = 0, z = 0, rz = r, a0 = 0 } = {}) => Array.from({ length: k }, (_, i) => { const a = a0 + (i / k) * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * rz]; });
export const box = (c, [x0, x1], [y0, y1], [z0, z1]) => loft(c, [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]]);
/** Đùn biên dạng [x,y] theo z; mặt trước/sau có thể thu nhỏ quanh tâm (vát cạnh). */
export const extrude = (c, pts, z0, z1, bevel = 0) => {
  const o = mid(pts.map(([x, y]) => [x, y, 0])), xs = pts.map((p) => Math.abs(p[0] - o[0])), ys = pts.map((p) => Math.abs(p[1] - o[1])), kx = 1 - bevel / Math.max(...xs), ky = 1 - bevel / Math.max(...ys);
  const at = (z, b) => pts.map(([x, y]) => (b ? [o[0] + (x - o[0]) * kx, o[1] + (y - o[1]) * ky, z] : [x, y, z]));
  return loft(c, bevel ? [at(z0, 1), at(z0 + bevel, 0), at(z1 - bevel, 0), at(z1, 1)] : [at(z0, 0), at(z1, 0)]);
};
/** Trụ trục z (ống kính, nút sau lưng máy). */
export const tubeZ = (c, x, y, zr, k = 10, a0 = Math.PI / 10) => loft(c, zr.map(([z, r]) => Array.from({ length: k }, (_, i) => { const a = a0 + (i / k) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; })));
/** Đoạn chi thuôn giữa hai khớp, k cạnh. */
export function limb(c, a, b, ra, rb, k = 5) {
  const d = norm(sub(b, a)), u = norm(cross(d, Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), v = cross(d, u);
  const at = (p, r) => Array.from({ length: k }, (_, i) => { const t = (i / k) * Math.PI * 2 + 0.3, s = Math.cos(t) * r, w = Math.sin(t) * r; return [p[0] + u[0] * s + v[0] * w, p[1] + u[1] * s + v[1] * w, p[2] + u[2] * s + v[2] * w]; });
  return loft(c, [at(a, ra), at(b, rb)]);
}
export const sheet = (c, f) => ({ c, f, two: true });

/* ---------- Biến đổi ---------- */
export const map = (parts, fn) => parts.map((p) => ({ ...p, f: p.f.map((q) => q.map(fn)) }));
export const move = (parts, x, y, z = 0) => map(parts, (p) => [p[0] + x, p[1] + y, p[2] + z]);
export const scale = (parts, s) => map(parts, (p) => [p[0] * s, p[1] * s, p[2] * s]);
const rotP = (ax, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return ax === "y" ? (p) => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c] : ax === "x" ? (p) => [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c] : (p) => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
export const rot = (parts, ax, deg) => map(parts, rotP(ax, deg));

/* ---------- Tô và xuất ---------- */
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const LIGHT = norm([-0.5, 0.78, 0.62]);
function shade(c, nrm, j, contrast) {
  const t = Math.max(0, Math.min(1, 0.5 + 0.5 * dot(nrm, LIGHT) + j)), b = hex(c);
  const col = t < 0.62 ? mix(b, [24, 26, 52], ((0.62 - t) / 0.62) * contrast) : mix(b, [255, 250, 236], ((t - 0.62) / 0.38) * contrast * 0.36);
  return `#${col.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}
const EPS = 0.02;
function split(poly, n, d) {
  const s = poly.p.map((q) => dot(n, q) - d);
  if (s.every((v) => v > -EPS)) return s.every((v) => v < EPS) ? { on: 1 } : { front: poly };
  if (s.every((v) => v < EPS)) return { back: poly };
  const f = [], b = [];
  poly.p.forEach((q, i) => { const k = (i + 1) % poly.p.length, r = poly.p[k]; if (s[i] > -EPS) f.push(q); if (s[i] < EPS) b.push(q); if ((s[i] > EPS && s[k] < -EPS) || (s[i] < -EPS && s[k] > EPS)) { const t = s[i] / (s[i] - s[k]), m = q.map((v, x) => v + (r[x] - v) * t); f.push(m); b.push(m); } });
  return { front: f.length > 2 ? { ...poly, p: f } : null, back: b.length > 2 ? { ...poly, p: b } : null };
}
function bsp(list, emit) {
  if (!list.length) return;
  let best = 0, cost = Infinity;
  for (let k = 0; k < Math.min(12, list.length); k++) { const i = Math.floor((k / Math.min(12, list.length)) * list.length), { n, p } = list[i], d = dot(n, p[0]); let c = 0; for (const q of list) { let a = 0, b = 0; for (const v of q.p) { const s = dot(n, v) - d; if (s > EPS) a = 1; else if (s < -EPS) b = 1; } c += a && b; } if (c < cost) { cost = c; best = i; } }
  const node = list[best], d = dot(node.n, node.p[0]), F = [], B = [], on = [node];
  list.forEach((q, i) => { if (i === best) return; const r = split(q, node.n, d); if (r.on) on.push(q); if (r.front) F.push(r.front); if (r.back) B.push(r.back); });
  const up = node.n[2] > 0;
  bsp(up ? B : F, emit); on.forEach(emit); bsp(up ? F : B, emit);
}
const r1 = (v) => Math.round(v * 10) / 10;
/** Xuất nhóm khối tại (ox, oy) trên canvas, phóng s, xoay nhìn yaw/pitch. */
export function draw(parts, { x = 0, y = 0, s = 1, yaw = 0, pitch = 0, contrast = 0.55, jitter = 0.05, seed = 7 } = {}) {
  const r = rng(seed), v = rot(rot(parts, "y", yaw), "x", pitch), list = [];
  for (const part of v) for (const p of part.f) {
    let nrm = normal(p);
    if (nrm[2] <= 0.001) { if (!part.two) continue; nrm = nrm.map((k) => -k); }
    if (nrm[2] <= 0.001) continue;
    list.push({ p, n: nrm, c: part.flat ? part.c : shade(part.c, nrm, (r() - 0.5) * jitter * 2, contrast) });
  }
  let o = "";
  bsp(list, ({ p, c }) => { o += `<path d="M${p.map((q) => `${r1(x + q[0] * s)} ${r1(y - q[1] * s)}`).join("L")}Z" fill="${c}" stroke="${c}"/>`; });
  return `<g class="p">${o}</g>`;
}
/** Ma trận SVG đặt markup phẳng (hệ u sang phải, v xuống) lên mặt có gốc O và hai trục U, V trong không gian khối. */
export function plane(O, U, V, { x = 0, y = 0, s = 1, yaw = 0, pitch = 0 } = {}) {
  const f = (p) => { const q = rotP("x", pitch)(rotP("y", yaw)(p)); return [x + q[0] * s, y - q[1] * s]; }, o = f(O), u = f([O[0] + U[0], O[1] + U[1], O[2] + U[2]]), w = f([O[0] + V[0], O[1] + V[1], O[2] + V[2]]);
  return `matrix(${[u[0] - o[0], u[1] - o[1], w[0] - o[0], w[1] - o[1], o[0], o[1]].map((k) => Math.round(k * 1000) / 1000).join(" ")})`;
}
