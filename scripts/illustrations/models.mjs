// Vật mẫu low poly: người, chim, cây, núi, máy ảnh A7 và A7C.
import { loft, ring, box, extrude, tubeZ, limb, sheet, move, scale, rot, rng } from "./poly.mjs";

export const K = { ink: "#2b2d33", body: "#3a3d45", dark: "#1d1e22", key: "#6b6f79", orange: "#d9531a", skin: "#eebf9f", hair: "#3a2a26", denim: "#4a5672", white: "#f3efe6", moss: "#5f9455", sage: "#9cc07c", rock: "#a39d95", wood: "#8a6244", sky: "#f3e7d3", glass: "#4f74a8", metal: "#c9ccd2" };

/* ---------- Đầu chibi: to, tròn, mặt trước phẳng để đặt mắt và miệng ---------- */
const tpl = [[-0.55, 1], [0.55, 1], [0.97, 0.3], [0.9, -0.5], [0.45, -1], [-0.45, -1], [-0.9, -0.5], [-0.97, 0.3]];
const hr = (y, rx, rz, dz = 0) => tpl.map(([x, z]) => [x * rx, y, z * rz + dz]);
const FZ = 39, FACE = [[-43, 20, 20, 8], [-29, 38, 33, FZ - 33], [-4, 45, 39, 0], [16, 45, 39, 0], [38, 34, 33, 0], [50, 13, 15, 0]];
const decal = (c, pts) => ({ c, flat: true, two: true, f: [pts.map(([x, y, z = 0]) => [x, y, FZ + 0.8 + z])] });

/** style: bob | pony | short; eyes: open | closed */
export function head({ skin = K.skin, hair = K.hair, style = "bob", eyes = "open" } = {}) {
  const p = [loft(skin, FACE.map((r) => hr(...r)))];
  const eye = (x) => eyes === "closed" ? [decal("#2a211f", [[x - 6.4, -7], [x - 5.2, -4.6], [x, -8], [x + 5.2, -4.6], [x + 6.4, -7], [x, -11.4]])] : [decal("#2a211f", [[x - 4.2, -13], [x - 4.2, -3], [x, 1.5], [x + 4.2, -3], [x + 4.2, -13], [x, -17]]), decal("#ffffff", [[x - 0.6, -3.4, 0.4], [x + 2.6, -4.4, 0.4], [x + 2.2, -0.8 - 1.4, 0.4]])];
  p.push(...eye(-14.5), ...eye(14.5), decal("#b9503d", [[-4.6, -20.5], [4.6, -20.5], [0, -25]]));
  const low = style === "bob" ? -36 : style === "pony" ? -14 : -8;
  const R = [[low, 49, 42, -5], [-4, 51, 45, -3], [18, 52, 46, -2], [42, 42, 41, -2], [58, 16, 18, -3]].map((r) => hr(...r)), f = [];
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 8; j++) {
    const q = (j + 1) % 8;
    if (i < 2 && (j === 0 || (i === 0 && style !== "bob" && (j === 1 || j === 7)))) continue;
    const A = R[i][j], B = R[i][q], C = R[i + 1][q], E = R[i + 1][j];
    f.push(...((i + j) % 2 ? [[A, B, E], [B, C, E]] : [[A, B, C], [A, C, E]]));
  }
  f.push(R[4]);
  // Mái: ba mũi tam giác
  const [L, Q] = [R[2][0], R[2][1]], z = L[2], w = Q[0] - L[0], P = (t, y, dz = 0) => [L[0] + w * t, y, z + dz];
  f.push([P(0, 18), P(0.42, 18), P(0.12, 1, -2)], [P(0.3, 18), P(0.76, 18), P(0.6, 5, 1)], [P(0.66, 18), P(1, 18), P(0.95, 2, -2)]);
  p.push(sheet(hair, f));
  if (style === "pony") p.push(limb(K.orange, [0, 20, -38], [0, 20, -48], 7, 7, 6), limb(hair, [0, 20, -46], [0, 24, -74], 8, 17, 6), limb(hair, [0, 24, -74], [0, -4, -112], 17, 2, 6));
  return p;
}

/* ---------- Người chibi, mặt nhìn +z, chân ở y=0, cao khoảng 197 ---------- */
export const POSE = {
  stand: { hip: [0, 62, 0], sh: [0, 116, 0], hd: [0, 151, 2], aL: [[-35, 94, 0], [-38, 70, 7]], aR: [[35, 94, 0], [38, 70, 7]], lL: [[-13, 38, 3], [-13, 13, 0]], lR: [[13, 38, 3], [13, 13, 0]], ft: [0, 0] },
  wave: { hip: [0, 62, 0], sh: [0, 116, 0], hd: [0, 151, 2], aL: [[-35, 94, 0], [-38, 70, 7]], aR: [[46, 112, 6], [58, 138, 10]], lL: [[-13, 38, 3], [-13, 13, 0]], lR: [[13, 38, 3], [13, 13, 0]], ft: [0, 0] },
  sit: { hip: [0, 54, -4], sh: [0, 107, -4], hd: [0, 142, 0], aL: [[-34, 82, 10], [-20, 68, 32]], aR: [[34, 82, 10], [20, 68, 32]], lL: [[-14, 53, 34], [-14, 13, 34]], lR: [[14, 53, 34], [14, 13, 34]], ft: [0, 0] },
  run: { hip: [0, 72, 0], sh: [0, 122, 14], hd: [0, 157, 24], aL: [[-38, 98, 34], [-36, 104, 58]], aR: [[39, 102, -12], [36, 84, 10]], lL: [[-13, 48, -22], [-13, 54, -54]], lR: [[13, 62, 32], [13, 34, 30]], ft: [82, 8] },
};
/** look: quay riêng đầu về phía người xem (độ). */
export function person({ pose = "stand", shirt = K.orange, pants = K.denim, shoes = K.white, skin = K.skin, hair = K.hair, style = "bob", look = 0, eyes = "open" } = {}) {
  const P = POSE[pose], [hx, hy, hz] = P.hip, [sx, sy, sz] = P.sh;
  const T = (t, rx, rz) => tpl.map(([x, z]) => [hx + (sx - hx) * t + x * rx, hy + (sy - hy) * t, hz + (sz - hz) * t + z * rz]);
  const parts = [loft(shirt, [T(-0.1, 27, 20), T(0.35, 28, 21), T(0.85, 25, 18), T(1.06, 14, 11)])];
  for (const [side, [el, wr]] of [[-1, P.aL], [1, P.aR]]) { const s = [sx + side * 21, sy - 7, sz]; parts.push(limb(shirt, s, el, 10.5, 9.6), limb(shirt, el, wr, 9.6, 8.6), limb(skin, wr, wr.map((v, i) => v + (v - el[i]) * 0.42), 7.6, 5.4)); }
  for (const [side, [kn, an], a] of [[-1, P.lL, P.ft[0]], [1, P.lR, P.ft[1]]]) {
    parts.push(limb(pants, [hx + side * 12, hy, hz], kn, 14, 12), limb(pants, kn, an, 12, 10));
    const shoe = loft(shoes, [[[-10, -13, -11], [10, -13, -11], [11, -13, 21], [-11, -13, 21]], [[-9, 2, -10], [9, 2, -10], [7, -3, 16], [-7, -3, 16]]]);
    parts.push(...move(rot([shoe], "x", a), ...an));
  }
  return [...parts, ...move(rot(scale(head({ skin, hair, style, eyes }), 0.8), "y", look), ...P.hd)];
}

/** Chim tròn bay sang phải (+x). */
export function bird({ c = "#4f6f9f", belly = K.white } = {}) {
  const hexa = (list) => list.map(([x, y, ry, rz]) => Array.from({ length: 7 }, (_, k) => { const a = (k / 7) * Math.PI * 2; return [x, y + Math.sin(a) * ry, Math.cos(a) * rz]; }));
  const wing = (s) => sheet(c, [[[16, 12, s * 18], [-18, 10, s * 16], [-14, 48, s * 50]], [[16, 12, s * 18], [-14, 48, s * 50], [10, 50, s * 54]], [[10, 50, s * 54], [-14, 48, s * 50], [-30, 66, s * 84]]]);
  const eye = (s) => loft("#1d1e22", [ring(12, 4.6, 6, { x: 27, z: s * 18.5, rz: 3 }), ring(20, 4.6, 6, { x: 27, z: s * 17, rz: 3 })]);
  return [loft(c, hexa([[-38, 2, 6, 6], [-20, 1, 21, 20], [6, 3, 27, 25], [26, 9, 23, 21], [40, 11, 11, 10]])), loft(belly, hexa([[-16, -7, 15, 15], [8, -6, 21, 20.5], [30, 0, 13, 14]])), wing(1), wing(-1), eye(1), eye(-1),
    sheet(c, [[[-32, 4, 0], [-68, 10, 17], [-60, 10, 0]], [[-32, 4, 0], [-60, 10, 0], [-68, 10, -17]]]), loft("#f0a02c", [[[37, 5, 6], [37, 5, -6], [37, 15, 0]], [[56, 7, 0.4], [56, 7, -0.4], [56, 7.8, 0]]])];
}

/* ---------- Cảnh ---------- */
export const pine = (h = 100, c = K.moss) => [loft(K.wood, [ring(0, h * 0.05, 5), ring(h * 0.3, h * 0.045, 5)]), loft(c, [ring(h * 0.2, h * 0.27, 6), ring(h * 0.64, h * 0.05, 6)]), loft(c, [ring(h * 0.48, h * 0.2, 6, { a0: 0.5 }), ring(h, h * 0.006, 6, { a0: 0.5 })])];
export const peak = (r, h, c = K.rock, seed = 3, snow = true) => { const q = rng(seed), k = 7, mk = (y, s) => Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2, j = 0.82 + q() * 0.36; return [Math.cos(a) * r * s * j, y * (0.92 + q() * 0.16), Math.sin(a) * r * s * j]; }); const a = mk(0, 1), b = mk(h * 0.62, 0.42), t = Array.from({ length: k }, (_, i) => [Math.cos(i) * 0.5, h, Math.sin(i) * 0.5]); return [loft(c, [a, b]), loft(snow ? K.white : c, [b, t])]; };
/** Mặt đất lưới tam giác, cao độ theo hàm h(x,z). */
export function ground(c, [x0, x1, nx], [z0, z1, nz], h, seed = 5) {
  const q = rng(seed), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, g = Array.from({ length: nz + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => { const x = x0 + i * dx + (i && i < nx ? (q() - 0.5) * dx * 0.6 : 0), z = z0 + j * dz + (j && j < nz ? (q() - 0.5) * dz * 0.6 : 0); return [x, h(x, z) + (q() - 0.5) * 10, z]; })), f = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const [a, b, d, e] = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]]; f.push(...((i + j) % 2 ? [[a, b, d], [a, d, e]] : [[a, b, e], [b, d, e]])); }
  return sheet(c, f);
}
export const slab = (r, c = K.sage) => [loft(c, [ring(0, r, 7, { a0: 0.2 }), ring(-10, r, 7, { a0: 0.2 })]), loft("#8a6f55", [ring(-10, r * 0.98, 7, { a0: 0.2 }), ring(-30, r * 0.72, 7, { a0: 0.2 })])];

/* ---------- Máy ảnh (đơn vị gần mm). Lưng máy quay về +z, tay cầm ở +x ---------- */
const body = (w, h, ch) => [[-w, ch], [-w + ch, 0], [w - ch, 0], [w, ch], [w, h - ch * 1.4], [w - ch * 1.6, h], [-w + ch * 1.6, h], [-w, h - ch * 1.4]];
const dialY = (x, z, r, y0, y1, c = K.key) => loft(c, [ring(y0, r, 9, { x, z }), ring(y1, r * 0.94, 9, { x, z })]);
const MX = -9; // tâm ngàm nhìn từ lưng máy
/** Màn hình: gốc trên trái và cỡ, để đặt nội dung bằng plane(). */
export const SCREEN = { a7: { o: [-57, 61, 27.2], w: 69, h: 46 }, a7c: { o: [-54, 53, 24.2], w: 66, h: 44 } };
export function camera(model = "a7", { lens = true, top = K.body } = {}) {
  const a7 = model === "a7", W = a7 ? 65 : 62, H = a7 ? 78 : 66, zb = a7 ? 22 : 19, S = SCREEN[model], my = a7 ? 40 : 34, p = [];
  p.push(extrude(K.body, body(W, a7 ? H : H - 14, 6), -zb, zb, 3));
  if (!a7) p.push(extrude(top, [[-W, H - 16], [W, H - 16], [W, H - 5], [W - 7, H], [-W + 7, H], [-W, H - 5]], -zb, zb, 2));
  // Tay cầm phía trước, bên phải khi nhìn từ sau
  const gh = a7 ? 74 : 58, gz = a7 ? -46 : -36;
  p.push(loft(K.dark, [[0, 0], [gh * 0.72, 0], [gh, 3]].map(([y, d], i) => [[36, y, -zb + 2], [W - 1, y, -zb + 2], [W - 3, y, gz + 8 + d], [W - 10, y, gz + d - (i === 1 ? 3 : 0)], [43, y, gz + d - (i === 1 ? 3 : 0)], [37, y, gz + 10 + d]])));
  p.push(dialY(51, gz + 13, 6.4, gh, gh + 5, K.metal));
  if (a7) {
    p.push(loft(K.body, [[[-37, H - 1, -zb - 1], [19, H - 1, -zb - 1], [19, H - 1, zb - 1], [-37, H - 1, zb - 1]], [[-25, H + 19, -zb + 7], [7, H + 19, -zb + 7], [9, H + 19, zb - 2], [-27, H + 19, zb - 2]]]));
    p.push(extrude(K.dark, [[-29, 70], [-25, 66], [7, 66], [11, 70], [11, 90], [7, 94], [-25, 94], [-29, 90]], zb - 2, zb + 9, 2), box(K.glass, [-20, 2], [74, 87], [zb + 8, zb + 9.6]));
    p.push(box(K.dark, [-17, -1], [H + 19, H + 21], [-6, 12]), dialY(29, -2, 9.5, H, H + 12), dialY(42, 13, 6.5, H, H + 7), dialY(55, 9, 7, H, H + 8));
  } else {
    p.push(box(K.dark, [-W + 1, -W + 30], [H - 11, H + 5], [zb - 16, zb + 5]), box(K.glass, [-W + 5, -W + 22], [H - 7, H + 2], [zb + 4.6, zb + 5.6]));
    p.push(box(K.dark, [-17, -1], [H, H + 2], [-6, 12]), dialY(28, 2, 8.6, H, H + 7), dialY(51, 7, 7, H, H + 7));
  }
  // Màn hình và ba điểm chạm chính sau lưng máy
  const [ox, oy, oz] = S.o;
  p.push(box(K.dark, [ox - 3, ox + S.w + 3], [oy - S.h - 3, oy + 3], [zb - 1, oz]));
  p.push(tubeZ(K.key, a7 ? 33 : 34, a7 ? 30 : 27, [[zb - 1, 11], [zb + 2.6, 10.4]], 10), tubeZ(K.dark, a7 ? 33 : 34, a7 ? 30 : 27, [[zb, 5], [zb + 3.6, 4.6]], 8), tubeZ(K.key, 30, a7 ? 68 : 46, [[zb - 1, 4], [zb + 2, 3.6]], 7));
  if (a7) p.push(tubeZ(K.key, 31, 53, [[zb - 1, 4.4], [zb + 4, 3]], 7));
  // Ngàm và ống kính
  p.push(tubeZ(K.metal, MX, my, [[-zb + 1, 31], [-zb - 3, 31]], 12), tubeZ(K.orange, MX, my, [[-zb - 3, 30.4], [-zb - 4.4, 30.4]], 12));
  // Tháo ống: lòng ngàm tối và cảm biến full-frame 36×24
  if (!lens) p.push(tubeZ(K.dark, MX, my, [[-zb - 4, 26], [-zb - 4.8, 26]], 12), box(K.glass, [MX - 18, MX + 18], [my - 12, my + 12], [-zb - 6, -zb - 4.6]));
  if (lens) p.push(tubeZ(K.body, MX, my, [[-zb - 4, 30], [-zb - 16, 31]], 12), tubeZ(K.dark, MX, my, [[-zb - 16, 31.6], [-zb - 34, 31.6]], 12), tubeZ(K.body, MX, my, [[-zb - 34, 31], [-zb - 50, 32]], 12), tubeZ(K.dark, MX, my, [[-zb - 50, 28], [-zb - 50.8, 27]], 12), tubeZ(K.glass, MX, my, [[-zb - 50.6, 21], [-zb - 55, 10]], 9));
  return p;
}

/* ---------- Đồ vật khác. Mặt hiển thị quay về +z, tâm ở 0,0 ---------- */
const slabRect = (w, h, c) => [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]];
/** Điện thoại 76×152, mặt kính ở z = 5. */
export const phone = () => [extrude(K.dark, slabRect(38, 76, 8), -5, 5, 2)];
export const PHONE = { o: [-34, 72, 5.2], w: 68, h: 144 };
/** Laptop: màn hình đứng ở z = 0, bàn phím chìa về phía người xem. */
export const laptop = () => [box(K.dark, [-76, 76], [0, 100], [-4, 0]), loft(K.metal, [[[-84, -6, -4], [84, -6, -4], [94, -6, 88], [-94, -6, 88]], [[-84, 0, -4], [84, 0, -4], [94, -3, 88], [-94, -3, 88]]]), loft(K.key, [[[-66, -0.6, 10], [66, -0.6, 10], [70, -2, 50], [-70, -2, 50]], [[-66, 0.6, 10], [66, 0.6, 10], [70, -0.8, 50], [-70, -0.8, 50]]])];
export const LAPTOP = { o: [-70, 95, 0.3], w: 140, h: 90 };
/** Thẻ SD 48×64, góc vát trên phải, nhìn mặt nhãn. */
export const sdCard = (c = K.denim) => [extrude(c, [[-24, -32], [24, -32], [24, 20], [13, 32], [-24, 32]], -3, 3, 1.2), box(K.white, [-17, 17], [-24, 12], [2.6, 3.6])];
/** Tấm ảnh đứng rộng w, cao h, đáy ở y = 0. */
export const print = (w, h, c = K.white) => [box(c, [-w / 2, w / 2], [0, h], [-2, 2])];
