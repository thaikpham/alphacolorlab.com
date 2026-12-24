// Đầu mẫu và bộ chiếu sáng cho các bài về ánh sáng chân dung.
//   bust()    đầu người low poly có mũi, hốc mắt, gò má, đủ khối để thấy bóng mũi và tam giác sáng trên má
//   relit()   vẽ khối dưới các đèn thật: tính hướng, cỡ nguồn và bóng đổ, xuất đa giác tô phẳng theo từng bậc
// Đèn: { az, el, size, power, color }. az: 0 là phía máy ảnh, 90 là bên phải hình, 180 là sau lưng. el: độ cao so với mặt.
// size: góc mà nguồn sáng chiếm khi nhìn từ mặt người mẫu (độ). Nhỏ là sáng cứng, lớn là sáng mềm.
import { normal, mix, hex, rot, loft, sheet, scale, move } from "./poly.mjs";
import { K } from "./models.mjs";

const RAD = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/* ---------- Đầu mẫu. Mỗi hàng là một độ cao, mỗi cột đi từ giữa mặt ra tai: [x, z] ---------- */
const FACE = [
  [106, [0, 54], [15, 53], [31, 46], [45, 32], [55, 9], [58, -28]],
  [76, [0, 77], [16, 76], [35, 69], [53, 52], [67, 23], [71, -26]],
  [48, [0, 85], [15, 84], [35, 78], [56, 60], [71, 28], [76, -24]],
  [31, [0, 87], [12, 87], [32, 83], [55, 66], [71, 32], [77, -22]],
  [15, [0, 87], [9, 81], [30, 79], [53, 65], [70, 32], [77, -22]],
  [-6, [0, 97], [10, 80], [30, 77], [53, 65], [70, 33], [76, -22]],
  [-28, [0, 113], [17, 86], [33, 77], [53, 61], [67, 29], [73, -22]],
  [-38, [0, 90], [14, 85], [31, 75], [50, 57], [64, 26], [70, -22]],
  [-58, [0, 87], [14, 83], [29, 73], [48, 53], [62, 23], [67, -24]],
  [-84, [0, 83], [13, 80], [26, 69], [41, 47], [52, 15], [57, -28]],
  [-99, [0, 73], [12, 70], [23, 58], [34, 35], [42, 5], [47, -32]],
];
const row = ([y, ...pts]) => [...pts.slice(1).reverse().map(([x, z]) => [-x, y, z]), ...pts.map(([x, z]) => [x, y, z])];
const strip = (R) => { const f = []; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < R[i].length - 1; j++) { const a = R[i][j], b = R[i][j + 1], c = R[i + 1][j + 1], d = R[i + 1][j], left = j < (R[i].length - 1) / 2; f.push(...(left ? [[a, d, c], [a, c, b]] : [[a, d, b], [b, d, c]])); } return f; };
const oct = (y, rx, rz, z, k = 10) => Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2; return [Math.sin(a) * rx, y, Math.cos(a) * rz + z]; });
const flat = (c, pts) => ({ c, f: [pts], two: true, flat: true });

/** Đầu, cổ và vai. Mặt nhìn +z, tâm đầu gần gốc tọa độ; cao từ khoảng -210 đến 130. hair: null là đầu trọc. */
export function bust({ skin = K.skin, hair = K.hair, shirt = K.orange, eyes = true, catchlight = [[1, 7], [4.5, 7], [4.5, 2.5], [1, 2.5]] } = {}) {
  const R = FACE.map(row), p = [sheet(skin, strip(R))];
  p.push(loft(skin, [oct(-94, 40, 34, 4), oct(-116, 38, 32, 0), oct(-140, 42, 34, -4)]));
  p.push(sheet(skin, [[...R.at(-1)].reverse()]));
  // Tai
  for (const d of [-1, 1]) p.push(loft(skin, [[[d * 70, 20, -4], [d * 72, 24, -22], [d * 70, -22, -14], [d * 68, -18, -2]], [[d * 80, 24, -14], [d * 82, 26, -26], [d * 76, -20, -20], [d * 75, -16, -12]]]));
  p.push(loft(shirt, [oct(-128, 50, 42, -4), oct(-142, 84, 48, -6), oct(-166, 124, 54, -8), oct(-240, 132, 58, -8)]));
  if (eyes) for (const d of [-1, 1]) {
    const e = (x, y, z) => [d * 30 + x, y, z];
    p.push(flat("#2a211f", [e(-6.5, -5, 82), e(-6.5, 8, 82), e(0, 14, 82), e(6.5, 8, 82), e(6.5, -5, 82), e(0, -11, 82)]));
    if (catchlight) p.push({ ...flat("#ffffff", catchlight.map(([x, y]) => e(x, y, 83))), glow: true });
  }
  p.push(flat("#b8604e", [[-13, -60, 85], [0, -57.5, 89], [13, -60, 85], [6, -66, 88], [-6, -66, 88]]));
  if (hair) {
    // Tóc ngắn: mũ khối ôm đỉnh đầu, hai bên và gáy, mái chéo
    const ringAt = (y, rx, rz, z, front, q = 0.99) => [[rx * q, y, front], [rx, y, z - rz * 0.4], [rx * 0.66, y, z - rz * 0.9], [-rx * 0.66, y, z - rz * 0.9], [-rx, y, z - rz * 0.4], [-rx * q, y, front]];
    const S = [ringAt(-62, 62, 72, -14, -36, 0.9), ringAt(-6, 80, 86, -14, -30, 0.88), ringAt(40, 84, 92, -14, 20, 0.85), ringAt(84, 78, 90, -12, 34), ringAt(118, 56, 68, -10, 28), ringAt(134, 24, 36, -6, 12)];
    p.push({ ...sheet(hair, strip(S).map((q) => [...q].reverse())), bias: 9, z: 60 });
    const r = (i) => S[i][0], l = (i) => S[i].at(-1), m = [[-62, 62, 58], [-30, 72, 82], [6, 80, 90], [40, 70, 80], [62, 56, 58]], t = [[-46, 104, 62], [0, 112, 74], [46, 104, 62]];
    p.push({ bias: 9, z: 230, ...sheet(hair, [[l(2), m[0], l(3)], [l(3), m[0], t[0]], [m[0], m[1], t[0]], [m[1], m[2], t[1]], [m[1], t[1], t[0]], [m[2], m[3], t[1]], [m[3], t[2], t[1]], [m[3], m[4], t[2]], [m[4], r(3), t[2]], [m[4], r(2), r(3)],
      [l(3), t[0], l(4)], [t[2], r(3), r(4)], [t[0], t[1], l(5), l(4)], [t[1], t[2], r(4), r(5)], [t[1], r(5), l(5)], [l(5), r(5), S[5][1], S[5][2], S[5][3], S[5][4]]]) });
  }
  return p;
}

/* ---------- Chiếu sáng ---------- */
const dirOf = (az, el) => [Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), Math.cos(az * RAD) * Math.cos(el * RAD)];
const CELLS = 26;
/** Bản đồ che sáng theo một hướng: chia tam giác vào ô lưới trên mặt phẳng vuông góc với hướng đó. */
function occluder(tris, d) {
  const u = unit(cross(Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], d)), v = cross(d, u), P = (p) => [dot(p, u), dot(p, v), dot(p, d)];
  const T = tris.map((t) => Object.assign(t.map(P), { bias: t.bias })), xs = T.flat().map((p) => p[0]), ys = T.flat().map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), sx = CELLS / (Math.max(...xs) - x0 + 1e-6), sy = CELLS / (Math.max(...ys) - y0 + 1e-6), grid = Array.from({ length: CELLS * CELLS }, () => []);
  const cell = (q, o, k) => Math.max(0, Math.min(CELLS - 1, Math.floor((q - o) * k)));
  for (const t of T) {
    const [a, b, c] = t, det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(det) < 1e-6) continue;
    const X = t.map((p) => p[0]), Y = t.map((p) => p[1]);
    for (let i = cell(Math.min(...X), x0, sx); i <= cell(Math.max(...X), x0, sx); i++) for (let j = cell(Math.min(...Y), y0, sy); j <= cell(Math.max(...Y), y0, sy); j++) grid[j * CELLS + i].push([a, b, c, det, t.bias]);
  }
  return (p) => {
    const [x, y, z] = P(p), i = Math.floor((x - x0) * sx), j = Math.floor((y - y0) * sy);
    if (i < 0 || j < 0 || i >= CELLS || j >= CELLS) return 1;
    for (const [a, b, c, det, bias] of grid[j * CELLS + i]) {
      const s = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / det, t = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / det;
      if (s >= 0 && t >= 0 && s + t <= 1 && a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2]) > z + bias) return 0;
    }
    return 1;
  };
}
/** Các hướng mẫu rải đều trên đĩa sáng rộng `size` độ. */
function samples({ az, el, size = 3 }) {
  const c = dirOf(az, el), u = unit(cross(Math.abs(c[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], c)), v = cross(c, u), n = size > 6 ? 24 : 1, r = Math.tan((size / 2) * RAD);
  return Array.from({ length: n }, (_, i) => { const q = n === 1 ? 0 : r * Math.sqrt((i + 0.5) / n), a = i * 2.39996; return unit(c.map((k, j) => k + u[j] * Math.cos(a) * q + v[j] * Math.sin(a) * q)); });
}
const DARK = [27, 27, 48], GLOW = [255, 250, 238];
const tone = (c, e, g = 0.72) => { const b = hex(c), t = Math.max(0, e); return t <= 1 ? mix(mix(b, DARK, 0.9), b, Math.pow(t, g)) : mix(b, GLOW, Math.min(0.72, (t - 1) * 0.55)); };
const css = (v) => `#${v.map((k) => Math.max(0, Math.min(255, Math.round(k))).toString(16).padStart(2, "0")).join("")}`;
/** Gộp các đa giác kề nhau thành đường viền chung: cạnh chung đi hai chiều thì bỏ, cạnh còn lại nối thành vòng, bỏ điểm thẳng hàng. */
function outline(polys) {
  const key = (p) => `${p[0]},${p[1]}`, E = new Map();
  for (const p of polys) for (let i = 0; i < p.length; i++) { const a = key(p[i]), b = key(p[(i + 1) % p.length]); if (a === b) continue; if (E.get(b)?.includes(a)) { const l = E.get(b); l.splice(l.indexOf(a), 1); if (!l.length) E.delete(b); } else E.set(a, [...(E.get(a) ?? []), b]); }
  let d = "";
  while (E.size) {
    const start = E.keys().next().value, loop = []; let at = start;
    do { const l = E.get(at); if (!l) break; loop.push(at.split(",").map(Number)); const nx = l.pop(); if (!l.length) E.delete(at); at = nx; } while (at !== start);
    const q = loop.filter((p, i) => { const a = loop[(i + loop.length - 1) % loop.length], b = loop[(i + 1) % loop.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (b[0] - a[0]) * (p[1] - a[1])) > 1.2 * Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.5; });
    if (q.length > 2) d += `M${q.map((p) => p.join(" ")).join("L")}Z`;
  }
  return d;
}

/** Vẽ khối dưới các đèn. view: { x, y, s, yaw, pitch }. ambient: sáng nền, sub: số lần chia cạnh tam giác khi tìm mép bóng. */
export function relit(parts, lights, { x = 0, y = 0, s = 1, yaw = 0, pitch = 0, ambient = 0.1, sub = 5, step = 0.13, gamma = 0.72 } = {}) {
  const v = rot(rot(parts, "y", yaw), "x", pitch), list = [], tris = [];
  for (const part of v) for (const p of part.f) {
    let n = normal(p);
    if (!part.flat) for (let i = 1; i < p.length - 1; i++) tris.push(Object.assign([p[0], p[i], p[i + 1]], { bias: part.bias ?? 0.9 }));
    if (n[2] <= 0.001) { if (!part.two) continue; if (!part.flat) continue; n = n.map((k) => -k); }
    if (n[2] <= 0.001) continue;
    list.push({ p, n, c: part.c, glow: part.glow, flat: part.flat, z: p.reduce((a, q) => a + q[2] / p.length, 0) + (part.flat ? 14 : 0) + (part.z ?? 0) });
  }
  const L = lights.map((l) => ({ power: l.power ?? 1, dirs: samples(l).map((d) => ({ d, open: occluder(tris, d) })) }));
  const at = (p, n) => { const q = p.map((k, i) => k + n[i] * 0.5); let e = ambient; for (const { power, dirs } of L) { let a = 0; for (const { d, open } of dirs) { const c = dot(n, d); if (c > 0) a += c * open(q); } e += (power * a) / dirs.length; } return e; };
  const out = [], P2 = (q) => [Math.round(x + q[0] * s), Math.round(y - q[1] * s)], M = (ps) => `M${ps.map((q) => P2(q).join(" ")).join("L")}Z`, put = (d, c) => out.push(`<path d="${d}" fill="${c}" stroke="${c}"/>`);
  list.sort((a, b) => a.z - b.z);
  for (const { p, n, c, glow, flat } of list) {
    if (glow) { put(M(p), c); continue; }
    const o = p.reduce((a, q) => a.map((k, i) => k + q[i] / p.length), [0, 0, 0]), E = (q) => Math.min(flat ? 1 : 9, at(lerp(q, o, 0.004), n)), cells = [];
    for (let i = 1; i < p.length - 1; i++) {
      const size = Math.max(...[[p[0], p[i]], [p[i], p[i + 1]], [p[0], p[i + 1]]].map(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]))), k = Math.max(1, Math.min(sub, Math.ceil((size * s) / 7)));
      const g = (a, b) => lerp(lerp(p[0], p[i], a / k), lerp(p[0], p[i + 1], a / k), a ? b / a : 0), pts = Array.from({ length: k + 1 }, (_, a) => Array.from({ length: a + 1 }, (_, b) => { const q = g(a, b); return { q, e: E(q) }; }));
      for (let a = 0; a < k; a++) for (let b = 0; b <= a; b++) { cells.push([pts[a][b], pts[a + 1][b], pts[a + 1][b + 1]]); if (b < a) cells.push([pts[a][b], pts[a + 1][b + 1], pts[a][b + 1]]); }
    }
    const es = cells.flat().map((k) => k.e), hi = Math.max(...es), lo = Math.min(...es);
    const span = hi - lo;
    if (span < 0.05) { put(M(p), css(tone(c, (hi + lo) / 2, gamma))); continue; }
    const nb = Math.min(4, Math.max(1, Math.round(span / step))), lv = (i) => hi - (span * i) / nb;
    { const f = css(tone(c, hi, gamma)); out.push(`<path d="${M(p)}" fill="${f}" stroke="${f}"/>`); }
    for (let i = 0; i < nb; i++) {
      const thr = lv(i + 0.5), polys = [];
      for (const t of cells) {
        const inside = t.map((k) => k.e < thr);
        if (inside.every((k) => !k)) continue;
        if (inside.every(Boolean)) { polys.push(t.map((k) => k.q)); continue; }
        const poly = [];
        t.forEach((a, j) => { const b = t[(j + 1) % 3]; if (a.e < thr) poly.push(a.q); if (a.e < thr !== b.e < thr) { let [u, w] = a.e < thr ? [a.q, b.q] : [b.q, a.q]; for (let z = 0; z < 5; z++) { const m = lerp(u, w, 0.5); if (E(m) < thr) u = m; else w = m; } poly.push(lerp(u, w, 0.5)); } });
        polys.push(poly);
      }
      const d = outline(polys.map((q) => q.map(P2))); if (d) put(d, css(tone(c, lv(i + 1), gamma)));
    }
  }
  return `<g class="p" stroke-width=".7">${out.join("")}</g>`;
}
export { scale, move };

/* ---------- Đèn và phụ kiện. Mặt sáng quay về +z, chân đèn từ y = 0 xuống ---------- */
export const LIT = "#fff3cf", CLOTH = "#2f3138", SILVER = "#c9ccd2";
const ngon = (r, k, z, a0 = Math.PI / k, ry = r) => Array.from({ length: k }, (_, i) => { const a = a0 + (i / k) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * ry, z]; });
const rect = (w, h, z) => [[w / 2, h / 2, z], [-w / 2, h / 2, z], [-w / 2, -h / 2, z], [w / 2, -h / 2, z]];
const face = (c, pts) => ({ c, f: [pts], two: true, flat: true });
/** Thân đèn strobe: trụ nằm, đui đèn ở z = 0. */
export const strobe = (c = CLOTH) => [loft(c, [ngon(17, 8, -78), ngon(20, 8, -70), ngon(20, 8, -6), ngon(17, 8, 0)]), loft(K.orange, [ngon(20.6, 8, -22), ngon(20.6, 8, -15)])];
/** Softbox chữ nhật w×h. grid: thêm lưới tổ ong. */
export const softbox = (w = 150, h = 110, { d = 62, grid = false } = {}) => [...strobe(), loft(CLOTH, [ngon(20, 4, 0), rect(w, h, d)]), face(LIT, rect(w - 8, h - 8, d + 0.6)), ...(grid ? comb(w - 8, h - 8, d + 1, () => true) : [])];
const comb = (w, h, z, inside, n = 6) => { const s = w / n, o = []; for (let i = 1; i < n; i++) { const x = -w / 2 + i * s; o.push(loft(CLOTH, [rect(2.4, h, z), rect(2.4, h, z + 9)].map((r) => r.map(([a, b, c]) => [a + x, b, c])))); } const m = Math.round(h / s); for (let i = 1; i < m; i++) { const y = -h / 2 + (i * h) / m; o.push(loft(CLOTH, [rect(w, 2.4, z), rect(w, 2.4, z + 9)].map((r) => r.map(([a, b, c]) => [a, b + y, c])))); } void inside; return o; };
/** Octabox tám cạnh bán kính r. */
export const octabox = (r = 84, d = 62) => [...strobe(), loft(CLOTH, [ngon(20, 8, 0), ngon(r, 8, d)]), face(LIT, ngon(r - 5, 8, d + 0.6))];
/** Chảo hở: vành ngoài CLOTH, lòng màu `inner`; đáy hẹp ở z = 0. */
const bowl = (R, k, inner, a0 = 0) => { const rings = R.map(([z, r]) => ngon(r, k, z, a0)), out = [], inn = []; for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < k; j++) { const q = (j + 1) % k; out.push([rings[i][j], rings[i + 1][j], rings[i + 1][q], rings[i][q]]); inn.push([rings[i][j], rings[i][q], rings[i + 1][q], rings[i + 1][j]]); } return [sheetOne(inner, out), sheetOne(CLOTH, inn)]; };
const sheetOne = (c, f) => ({ c, f });
/** Beauty dish: chảo nông trắng, đĩa chắn giữa. */
export const beautyDish = (r = 62) => [...strobe(), ...bowl([[0, 20], [14, r * 0.72], [34, r]], 12, "#f6f0e2"), face(LIT, ngon(19, 12, 6)), loft("#e9e2d2", [ngon(21, 12, 27), ngon(21, 12, 31)])];
/** Magnum: chảo kim loại sâu, mặt hở, bóng đèn ở đáy. */
export const magnum = (r = 48) => [...strobe(), ...bowl([[0, 20], [40, r * 0.8], [70, r]], 12, SILVER), face(LIT, ngon(16, 12, 6))];
/** Chảo parabol sâu nhiều múi, đầu đèn trên cần trục quay ngược vào lòng chảo. */
export const para = (r = 92) => [face(SILVER, ngon(14, 16, -5.5)), ...bowl([[-6, 14], [6, r * 0.42], [34, r * 0.74], [80, r]], 16, SILVER), loft(K.key, [ngon(3, 6, 0), ngon(3, 6, 84)]), loft(CLOTH, [ngon(10, 8, 40), ngon(12, 8, 74)]), loft(LIT, [ngon(9, 8, 32), ngon(10, 8, 40)])];
/** Chụp tiêu chuẩn đi kèm đèn. */
export const reflector = (r = 32) => [...strobe(), ...bowl([[0, 20], [26, r]], 12, SILVER), face(LIT, ngon(16, 12, 6))];
/** Tấm LED vuông. */
export const ledPanel = (w = 120, h = 84) => [loft(CLOTH, [rect(w, h, -10), rect(w, h, 6)]), face(LIT, rect(w - 12, h - 12, 9)), loft(K.key, [rect(30, 24, -18), rect(30, 24, -10)])];
/** Đèn flash rời gắn chân máy, đầu đèn quay về +z. */
export const speedlight = () => [loft(CLOTH, [[[-19, -46, -12], [19, -46, -12], [19, -46, 12], [-19, -46, 12]], [[-20, 12, -13], [20, 12, -13], [20, 12, 13], [-20, 12, 13]]]), loft("#3a3d45", [[[-25, 14, -20], [25, 14, -20], [25, 14, 22], [-25, 14, 22]], [[-25, 44, -20], [25, 44, -20], [25, 44, 22], [-25, 44, 22]]]), face(LIT, [[-21, 18, 22.8], [21, 18, 22.8], [21, 40, 22.8], [-21, 40, 22.8]]), loft(K.metal, [[[-9, -54, -9], [9, -54, -9], [9, -54, 9], [-9, -54, 9]], [[-9, -46, -9], [9, -46, -9], [9, -46, 9], [-9, -46, 9]]])];
/** Chân đèn ba càng, đỉnh ở y = 0, đất ở y = -h. */
export const stand = (h = 200, z = -40) => { const leg = (a) => { const x = Math.cos(a) * h * 0.24, q = Math.sin(a) * h * 0.24; return loft(K.key, [[[x - 2, -h, z + q - 2], [x + 2, -h, z + q - 2], [x + 2, -h, z + q + 2], [x - 2, -h, z + q + 2]], [[-2, -h * 0.62, z - 2], [2, -h * 0.62, z - 2], [2, -h * 0.62, z + 2], [-2, -h * 0.62, z + 2]]]); }; return [loft(K.key, [[[-3, -h * 0.9, z - 3], [3, -h * 0.9, z - 3], [3, -h * 0.9, z + 3], [-3, -h * 0.9, z + 3]], [[-3, 0, z - 3], [3, 0, z - 3], [3, 0, z + 3], [-3, 0, z + 3]]]), leg(0.5), leg(2.6), leg(4.7)]; };
/** V-flat: hai tấm bản lề mở về +z, đáy ở y = 0. */
export const vflat = (c = "#fbf9f4", w = 86, h = 200, back = "#2b2d33") => [1, -1].flatMap((d) => { const a = 0.62, x = Math.cos(a) * w * d, z = Math.sin(a) * w; return [{ c, f: [d > 0 ? [[0, 0, 0], [x, 0, z], [x, h, z], [0, h, 0]] : [[x, 0, z], [0, 0, 0], [0, h, 0], [x, h, z]]] }, { c: back, f: [d > 0 ? [[x, 0, z - 3], [0, 0, -3], [0, h, -3], [x, h, z - 3]] : [[0, 0, -3], [x, 0, z - 3], [x, h, z - 3], [0, h, -3]]] }, { c: "#d9d6cf", f: [[[0, h, 0], [x, h, z], [x, h, z - 3], [0, h, -3]]], two: true }]; });
/** Sơ đồ nhìn từ trên: máy ảnh ở dưới, đầu người ở giữa, đèn là chấm cam. lights: [{ az, c, r }]. yaw: hướng quay mặt. */
export function topMap(x, y, r, lights, { yaw = 0, cam = true } = {}) {
  const h = r * 0.34, P = (az, k) => [Math.round(x + Math.sin(az * RAD) * k), Math.round(y + Math.cos(az * RAD) * k)], pt = (p) => p.join(" ");
  const nose = `M${pt(P(yaw - 62, h))}L${pt(P(yaw - 24, h * 1.12))}L${pt(P(yaw, h * 1.55))}L${pt(P(yaw + 24, h * 1.12))}L${pt(P(yaw + 62, h))}Z`;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#cfd2d8" stroke-width="4"/>${lights.map(({ az, c = K.orange, w = 11 }) => `<path d="M${pt(P(az - w, r * 0.96))}L${pt(P(az, h * 1.25))}L${pt(P(az + w, r * 0.96))}Z" fill="${LIT}"/><circle cx="${P(az, r)[0]}" cy="${P(az, r)[1]}" r="${Math.round(r * 0.17)}" fill="${c}"/>`).join("")}<circle cx="${x}" cy="${y}" r="${Math.round(h)}" fill="${K.hair}"/><path d="${nose}" fill="${K.skin}"/>${cam ? `<rect x="${x - r * 0.2}" y="${y + r * 1.4}" width="${r * 0.4}" height="${r * 0.26}" fill="${K.body}"/><rect x="${x - r * 0.09}" y="${y + r * 1.25}" width="${r * 0.18}" height="${r * 0.16}" fill="${K.dark}"/>` : ""}`;
}
/** Chân dung mẫu: đầu vai cắt trong khung w×h, tâm mặt ở giữa khung. bg: màu nền, không có thì nền trắng. */
export function portraitBox(x, y, w, h, lights, { bg, s = w / 290, yaw = 0, ambient = 0.13, dy = 0, look = {}, over = "", ...o } = {}) {
  const id = `b${x}-${y}`;
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${bg ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>` : ""}${relit(bust(look), lights, { x: x + w / 2, y: y + h * 0.47 + dy, s, yaw, ambient, ...o })}${over}</g>`;
}
/** Vệt sáng trên sàn từ đèn ở (x, z) tới người ở giữa phòng. */
export const spill = (x, z, w = 60, c = LIT) => { const l = Math.hypot(x, z), u = [-z / l, x / l]; return face(c, [[x * 0.92, 0.5, z * 0.92], [u[0] * w, 0.5, u[1] * w], [-u[0] * w, 0.5, -u[1] * w]]); };
/** Đặt đèn ở (x, cao h, z) trên sàn y = 0 và quay mặt sáng về tâm phòng; tilt: độ cúi. Trả về đèn kèm chân. */
export function place(parts, x, h, z, { k = 1, tilt = 0, foot = true } = {}) {
  const a = Math.atan2(-x, -z) / RAD, t = (p) => move(rot(p, "y", a), x, h, z);
  return [...t(rot(scale(parts, k), "x", tilt)), ...(foot ? t(stand(h, -30 * k)) : [])];
}
