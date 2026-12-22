// Đạo cụ và bối cảnh low poly: chó, mèo, chim đậu, cây, nhà, ghế, nón lá, xe hàng rong, xe tay ga, đèn lồng, dừa, thuyền, ruộng bậc thang, hoa, bọ rùa, ngón tay, máy ZV-E10.
// Động vật và người nhìn về +z. Chân vật ở y = 0.
import { loft, ring, box, extrude, tubeZ, limb, sheet, move, rot, scale } from "./poly.mjs";
import { K, bird, ground } from "./models.mjs";

export const C = { air: "#dcebf2", cream: "#f1e4cd", wall: "#ead9c0", teal: "#3f7f86", mustard: "#e0a542", rose: "#c98a7c", brick: "#a8604a", path: "#dccdb2", leaf: "#7fae62", dog: "#c98f56", cat: "#8d8a90" };

/** Khối thuôn dọc trục z. list: [z, y, bán kính ngang, bán kính dọc]. */
const alongZ = (c, list, k = 7) => loft(c, list.map(([z, y, rx, ry]) => Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2 + 0.22; return [Math.cos(a) * rx, y + Math.sin(a) * ry, z]; })));
/** Khối tròn ít mặt. */
export const blob = (c, r, x = 0, y = 0, z = 0, k = 6) => loft(c, [[-0.92, 0.42], [-0.3, 0.98], [0.42, 0.9], [0.95, 0.32]].map(([h, q], i) => ring(y + h * r, r * q, k, { x, z, a0: i * 0.35 })));
const eyes = (x, y, z, s = 1) => [-1, 1].map((d) => box("#241d1c", [d * x - 2 * s, d * x + 2 * s], [y - 3 * s, y + 3 * s], [z, z + 1.4]));

export function dog({ c = C.dog, run = false } = {}) {
  const leg = (x, z, dz) => [limb(c, [x, 26, z], [x, 4, z + dz], 6.5, 4.6), box(K.white, [x - 5, x + 5], [0, 6], [z + dz - 5, z + dz + 7])];
  const s = run ? 24 : 0;
  return [alongZ(c, [[-34, 36, 9, 9], [-20, 35, 15, 14], [10, 36, 17, 17], [26, 40, 12, 13]]), ...leg(-9, 18, s), ...leg(9, 18, s + (run ? 8 : 0)), ...leg(-9, -22, -s), ...leg(9, -22, -s - (run ? 8 : 0)),
    limb(c, [0, 40, 22], [0, 56, 32], 12, 13, 6), alongZ(c, [[18, 64, 12, 12], [28, 65, 19, 18], [42, 63, 17, 16], [47, 61, 11, 11]]), alongZ(K.white, [[44, 58, 10, 8], [57, 56, 7, 6]], 6), box("#241d1c", [-4, 4], [57, 62], [56, 59.5]),
    ...eyes(8.5, 68, 45), ...[-1, 1].map((d) => loft("#8a5a34", [[[d * 13, 80, 24], [d * 13, 80, 36], [d * 19, 78, 30]], [[d * 20, 56, 26], [d * 20, 56, 36], [d * 25, 57, 31]]])), limb(c, [0, 40, -32], [0, 60, -50], 5, 2)];
}
/** Mèo ngồi. */
export const cat = ({ c = C.cat } = {}) => [loft(c, [ring(0, 25, 7, { rz: 23 }), ring(18, 26, 7, { rz: 24 }), ring(44, 17, 7, { rz: 17, z: 3 }), ring(56, 12, 7, { rz: 12, z: 5 })]), loft(K.white, [ring(4, 11, 6, { z: 16, rz: 9 }), ring(42, 8, 6, { z: 14, rz: 7 })]), ...[-1, 1].map((d) => box(K.white, [d * 9 - 5, d * 9 + 5], [0, 7], [18, 30])),
  loft(c, [ring(52, 16, 8, { z: 8, rz: 14 }), ring(62, 25, 8, { z: 8, rz: 20 }), ring(76, 24, 8, { z: 8, rz: 19 }), ring(88, 13, 8, { z: 7, rz: 12 })]),
  ...[-1, 1].map((d) => loft(c, [[[d * 5, 84, 3], [d * 23, 76, 3], [d * 14, 80, 15]], [[d * 18, 102, 5], [d * 18.6, 102, 5], [d * 18.2, 102, 5.6]]])), ...[-1, 1].map((d) => box("#2c5b45", [d * 10 - 3.4, d * 10 + 3.4], [66, 74], [26, 28])), box(C.rose, [-3, 3], [60, 63.5], [27.4, 29]), limb(c, [20, 8, -12], [44, 6, 4], 7, 6), limb(c, [44, 6, 4], [50, 16, 18], 6, 3)];
/** Chim đậu: thân chim bay, cánh xếp. Quay sang +x. */
export const perched = () => { const b = bird(); const w = (s) => sheet("#41608c", [[[22, 16, s * 24], [-6, 22, s * 25], [-8, -6, s * 24]], [[-6, 22, s * 25], [-46, 2, s * 12], [-8, -6, s * 24]]]); return [b[0], b[1], w(1), w(-1), ...b.slice(4), limb("#b9702a", [2, -22, 6], [2, -36, 6], 2, 1.6), limb("#b9702a", [10, -22, -5], [10, -36, -5], 2, 1.6)]; };

export const tree = (h = 150, c = C.leaf) => [limb(K.wood, [0, 0, 0], [0, h * 0.5, 0], h * 0.055, h * 0.035, 6), blob(c, h * 0.3, 0, h * 0.66, 0), blob(c, h * 0.2, h * 0.2, h * 0.5, h * 0.06), blob(c, h * 0.19, -h * 0.2, h * 0.54, h * 0.04)];
export const bench = (w = 120) => [box(K.wood, [-w / 2, w / 2], [30, 36], [-16, 16]), box(K.wood, [-w / 2, w / 2], [46, 64], [-20, -15]), ...[-1, 1].map((d) => box(K.body, [d * w * 0.38 - 4, d * w * 0.38 + 4], [0, 62], [-14, 12]))];
/** Nhà phố: thân, mái dốc, cửa, cửa sổ. */
export const house = (w, h, c, roof, d = 90) => [box(c, [-w / 2, w / 2], [0, h], [-d / 2, d / 2]), loft(roof, [[[-w / 2 - 7, h, -d / 2 - 7], [w / 2 + 7, h, -d / 2 - 7], [w / 2 + 7, h, d / 2 + 7], [-w / 2 - 7, h, d / 2 + 7]], [[-w / 2 + 14, h + w * 0.34, -2], [w / 2 - 14, h + w * 0.34, -2], [w / 2 - 14, h + w * 0.34, 2], [-w / 2 + 14, h + w * 0.34, 2]]]),
  box(K.wood, [-w * 0.13, w * 0.13], [0, h * 0.4], [d / 2, d / 2 + 2]), ...[-0.3, 0.3].map((x) => box(K.white, [x * w - w * 0.12, x * w + w * 0.12], [h * 0.56, h * 0.84], [d / 2, d / 2 + 2])), ...[-0.3, 0.3].map((x) => box("#7d9db0", [x * w - w * 0.09, x * w + w * 0.09], [h * 0.59, h * 0.81], [d / 2 + 2, d / 2 + 3]))];
export const pot = (h = 60) => [loft(C.brick, [ring(0, h * 0.2, 7), ring(h * 0.38, h * 0.28, 7)]), ...[[-0.5, 0.95], [-0.2, 1.15], [0.12, 1.2], [0.42, 1.02], [0.6, 0.8]].map(([x, y], i) => sheet(i % 2 ? C.leaf : K.moss, [[[0, h * 0.36, 0], [x * h * 0.55 - h * 0.13, h * 0.75, 4 - i * 2], [x * h, y * h, 3]], [[0, h * 0.36, 0], [x * h, y * h, 3], [x * h * 0.55 + h * 0.13, h * 0.68, 5 - i]]]))];
export const lawn = (c = "#a9cb87", w = 620, z0 = -380, z1 = 760) => ground(c, [-w, w, 9], [z0, z1, 6], () => -4);

/* ---------- Đời thường Việt Nam ---------- */
/** Nón lá cho nhân vật; hd là vị trí đầu trong POSE. */
export const nonla = (hd = [0, 151, 2], c = "#ead9ae") => [loft(c, [ring(hd[1] + 24, 60, 10, { x: hd[0], z: hd[2] - 2 }), ring(hd[1] + 76, 1.5, 10, { x: hd[0], z: hd[2] - 2 })])];
/** Mũ bảo hiểm nửa đầu cho người đi xe. */
export const helmet = (hd = [0, 151, 2], c = C.mustard) => [loft(c, [[8, 47], [26, 45], [40, 33], [48, 14]].map(([y, r]) => ring(hd[1] + y, r, 10, { x: hd[0], z: hd[2] - 3 }))), loft(K.ink, [ring(hd[1] + 5, 48.5, 10, { x: hd[0], z: hd[2] - 3 }), ring(hd[1] + 10, 48.5, 10, { x: hd[0], z: hd[2] - 3 })])];
/** Ô che hàng, cán ở gốc. */
export const parasol = (h = 210, r = 95, c1 = K.orange, c2 = K.white) => [limb(K.wood, [0, 0, 0], [0, h, 0], 3.4, 3, 6), ...Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2, P = (t) => [Math.cos(t) * r, h - 26, Math.sin(t) * r]; return sheet(i % 2 ? c1 : c2, [[[0, h + 14, 0], P(a), P(b)]]); })];
/** Xe hàng rong: thùng gỗ, mặt bàn, nồi chè, bánh xe. */
export const cart = (c = C.teal) => [box(c, [-62, 62], [26, 84], [-26, 26]), box(K.wood, [-70, 70], [84, 91], [-32, 32]), ...[-40, 0, 40].map((x, i) => loft([C.mustard, K.metal, C.rose][i], [ring(91, 13, 8, { x }), ring(112, 14.5, 8, { x })])), ...[-40, 40].map((x) => tubeZ(K.ink, x, 18, [[27, 18], [33, 18]], 10)), ...[-40, 40].map((x) => tubeZ(K.metal, x, 18, [[32, 6], [35, 6]], 8))];
/** Xe tay ga, đầu xe quay về +x. */
export function scooter(c = C.teal) {
  const w = (x) => [tubeZ(K.ink, x, 21, [[-6, 21], [6, 21]], 12), tubeZ(K.metal, x, 21, [[-7.5, 10], [7.5, 10]], 10)];
  return [...w(-52), ...w(56), extrude(c, [[-74, 40], [-34, 24], [-20, 34], [-16, 70], [-70, 66]], -14, 14, 2), extrude(c, [[-34, 20], [38, 20], [38, 29], [-34, 32]], -13, 13, 1.5), extrude(c, [[30, 22], [42, 22], [52, 98], [40, 102]], -15, 15, 2), extrude(K.dark, [[-72, 66], [-14, 70], [-16, 80], [-70, 79]], -13, 13, 2), limb(c, [54, 30, 0], [48, 60, 0], 9, 6), limb(K.key, [44, 100, 0], [42, 112, 0], 4, 4), limb(K.dark, [40, 113, -26], [40, 113, 26], 3.4, 3.4, 6), box("#f6e6b4", [50, 57], [84, 95], [-7, 7]), box(K.orange, [-79, -73], [50, 60], [-7, 7])];
}
/** Đèn lồng treo, tâm ở 0,0,0. */
export const lantern = (c, r = 30) => [loft(c, [[-0.95, 0.4], [-0.5, 0.92], [0.05, 1.08], [0.55, 0.9], [0.95, 0.4]].map(([h, q]) => ring(h * r, r * q, 9))), loft(K.wood, [ring(r * 0.94, r * 0.34, 8), ring(r * 1.1, r * 0.34, 8)]), loft(K.wood, [ring(-r * 1.1, r * 0.34, 8), ring(-r * 0.94, r * 0.34, 8)]), limb(C.mustard, [0, -r * 1.1, 0], [0, -r * 1.9, 0], r * 0.09, r * 0.16, 6)];
export const palm = (h = 220) => { const top = [h * 0.16, h, 0]; return [limb(K.wood, [0, 0, 0], [h * 0.05, h * 0.5, 0], 9, 7, 6), limb(K.wood, [h * 0.05, h * 0.5, 0], top, 7, 5, 6), ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 + 0.3, u = [Math.cos(a), Math.sin(a)], q = [-u[1], u[0]], P = (r, y, k) => [top[0] + u[0] * r + q[0] * k, top[1] + y, u[1] * r + q[1] * k]; return sheet(i % 2 ? K.moss : C.leaf, [[P(0, 4, 0), P(h * 0.2, h * 0.08, h * 0.07), P(h * 0.2, h * 0.08, -h * 0.07)], [P(h * 0.2, h * 0.08, h * 0.07), P(h * 0.42, -h * 0.13, 0), P(h * 0.2, h * 0.08, -h * 0.07)]]); })]; };
/** Thuyền gỗ, mũi về +x. */
export const boat = (c = C.teal) => [loft(c, [[[-52, 0, -14], [44, 0, -14], [58, 0, 0], [44, 0, 14], [-52, 0, 14]], [[-66, 26, -23], [54, 26, -23], [88, 34, 0], [54, 26, 23], [-66, 26, 23]]]), loft(K.wood, [[[-62, 26, -20], [52, 26, -20], [78, 31, 0], [52, 26, 20], [-62, 26, 20]], [[-62, 28, -20], [52, 28, -20], [78, 33, 0], [52, 28, 20], [-62, 28, 20]]]), box(C.cream, [-40, -4], [28, 54], [-14, 14]), box(C.brick, [-45, 1], [54, 59], [-18, 18])];
export const lamppost = (h = 240, c = K.body) => [limb(c, [0, 0, 0], [0, h, 0], 5, 3.6, 6), limb(c, [0, h, 0], [34, h + 8, 0], 3.4, 3, 6), box("#f6e6b4", [24, 52], [h - 2, h + 6], [-7, 7]), box(c, [22, 54], [h + 6, h + 11], [-8, 8])];
/** Đám mây phẳng đáy. */
export const cloud = (s = 1, c = "#ffffff") => scale([blob(c, 30, -36, 0, 0), blob(c, 42, 6, 8, 0), blob(c, 28, 48, -2, 0)], s);
/** Ruộng bậc thang: các tấm xếp lùi dần về sau. */
export const terraces = (n = 7, w = 700) => Array.from({ length: n }, (_, i) => { const y = i * 26, z = 220 - i * 78, k = 9, edge = Array.from({ length: k + 1 }, (_, j) => { const x = -w / 2 + (j / k) * w; return [x, z + Math.sin(x / 95 + i * 1.7) * 26]; }); return [sheet(i % 3 === 1 ? "#d8c25a" : i % 3 === 2 ? "#8fbf6b" : "#b4cf6a", edge.slice(0, -1).map(([x, q], j) => [[x, y, q], [edge[j + 1][0], y, edge[j + 1][1]], [edge[j + 1][0], y, z - 130], [x, y, z - 130]])), sheet("#8a7a4e", edge.slice(0, -1).map(([x, q], j) => [[x, y - 26, q], [edge[j + 1][0], y - 26, edge[j + 1][1]], [edge[j + 1][0], y, edge[j + 1][1]], [x, y, q]]))]; }).flat();

/* ---------- Cận cảnh ---------- */
/** Hoa nhìn chếch từ trên, tâm ở 0,0,0. */
export function flower(r = 100, c = K.white, n = 9) {
  const petal = (a) => rot([loft(c, [[[-r * 0.12, 0, r * 0.2], [r * 0.12, 0, r * 0.2], [r * 0.25, r * 0.1, r * 0.72], [r * 0.09, r * 0.05, r], [-r * 0.09, r * 0.05, r], [-r * 0.25, r * 0.1, r * 0.72]], [[-r * 0.11, r * 0.05, r * 0.2], [r * 0.11, r * 0.05, r * 0.2], [r * 0.23, r * 0.13, r * 0.72], [r * 0.08, r * 0.08, r * 0.98], [-r * 0.08, r * 0.08, r * 0.98], [-r * 0.23, r * 0.13, r * 0.72]]])], "y", a);
  return [...Array.from({ length: n }, (_, i) => petal((i * 360) / n)).flat(), loft(C.mustard, [ring(0, r * 0.3, 9), ring(r * 0.14, r * 0.31, 9), ring(r * 0.24, r * 0.18, 9)])];
}
/** Bọ rùa bò về +z. */
export function ladybug() {
  const shell = [[0, 27, 32], [9, 28, 33], [20, 22, 26], [28, 9, 11]].map(([y, a, b]) => ring(y, a, 10, { rz: b }));
  const spot = (x, y, z, r) => blob("#241d1c", r, x, y, z, 6);
  return [loft(K.orange, shell), loft("#241d1c", [ring(2, 16, 8, { z: 32, rz: 12 }), ring(13, 15, 8, { z: 32, rz: 11 }), ring(18, 8, 8, { z: 31, rz: 6 })]), ...[-1, 1].flatMap((d) => [blob(K.white, 4.4, d * 8, 13, 40, 6), limb("#241d1c", [d * 6, 17, 33], [d * 15, 34, 40], 1.6, 1.3), ...[-16, 2, 18].map((z) => limb("#241d1c", [d * 22, 6, z], [d * 38, -2, z + 3], 2.6, 1.8)), spot(d * 15, 18, 9, 6.4), spot(d * 14, 18, -13, 5.6)]), spot(0, 25, 18, 4.6)];
}
/** Ngón tay chỉ xuống, đầu ngón ở 0,0,0. */
export const finger = (len = 60) => [limb(K.skin, [0, 5, 0], [0, 22, 3], 6.5, 8.6, 7), limb(K.skin, [0, 22, 3], [0, len * 0.62, 12], 8.6, 9.4, 7), limb(K.orange, [0, len * 0.6, 12], [0, len, 26], 13, 15, 7), loft("#f6d9c4", [[[-4, 6, 7], [4, 6, 7], [4, 15, 10], [-4, 15, 10]], [[-3.4, 6, 8.4], [3.4, 6, 8.4], [3.4, 14.4, 11], [-3.4, 14.4, 11]]])];

/* ---------- ZV-E10, đơn vị gần mm, lưng máy ở +z. Đo từ public/blog/zv-e10-may-hybrid-aps-c-{2,3}.jpg ---------- */
export const ZV_SCREEN = { o: [-40.5, 52, 19.2], w: 61, h: 41 };
export const ZV_SHUTTER = [36, 68, -23];
export function zve10({ focusRing = K.dark, wheel = K.key } = {}) {
  const W = 57.5, H = 64, Z = 15, mx = -18.6, my = 31, p = [];
  const rect = (w, h, c) => [[-w, c], [-w + c, 0], [w - c, 0], [w, c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c]];
  const top = (x, z, r, h, c) => loft(c, [ring(H - 0.5, r, 9, { x, z }), ring(H + h, r * 0.93, 9, { x, z })]);
  p.push(extrude(K.body, rect(W, H, 5), -Z, Z, 2.4));
  // Tay cầm trước nông, đỡ nút chụp
  p.push(loft(K.dark, [[0, 0], [44, -1], [63, 1]].map(([y, d]) => [[24, y, -Z + 1], [W - 0.5, y, -Z + 1], [W - 1.5, y, -Z - 9 + d], [W - 9, y, -Z - 14 + d], [32, y, -Z - 14 + d], [25, y, -Z - 8 + d]])));
  p.push(loft(K.key, [ring(62, 8, 9, { x: 36, z: -23 }), ring(66, 7.6, 9, { x: 36, z: -23 })]), loft(K.metal, [ring(66, 5, 9, { x: 36, z: -23 }), ring(68, 4.8, 9, { x: 36, z: -23 })]));
  // Nóc phẳng: chân đèn, lưới micro, công tắc, nút quay, C1, vòng xoay
  p.push(box(K.dark, [-46, -29], [H - 0.5, H + 2], [-9, 9]), box(K.metal, [-43, -32], [H + 1.5, H + 2.6], [-7, 6]), box("#4b4e57", [-27, 7], [H - 0.5, H + 1.6], [-10, 8]), box(K.key, [12, 20], [H - 0.5, H + 2.4], [-10, -5]), top(32.4, -6, 6, 1.8, C.brick), top(47, -7, 4, 1.6, K.key), top(21, 5, 3.6, 1.6, K.key), top(41.5, 6, 9, 5.5, K.key));
  // Lưng: khung màn hình lật bản lề trái, MENU, Fn, bánh xe, xem ảnh, xóa
  p.push(box(K.dark, [-48.6, 26], [2.5, 57], [Z - 1, Z + 4]), box(K.body, [-55, -48.6], [16, 38], [Z - 1, Z + 3.4]));
  const btn = (x, y, r, c = K.key, h = 1.8) => tubeZ(c, x, y, [[Z - 1, r], [Z + h, r * 0.9]], 8);
  p.push(btn(31.5, 50, 3.4), btn(31.5, 39.5, 3.4), btn(38.5, 23, 9, wheel, 2.6), btn(38.5, 23, 4, K.dark, 3.8), btn(31.5, 6.5, 3), btn(44, 6.5, 3), extrude(K.dark, [[36, 32], [55, 32], [55, 58], [36, 58]], Z - 1, Z + 3, 1.6));
  // Ngàm E và ống kit 16-50 ngắn
  p.push(tubeZ(K.metal, mx, my, [[-Z + 1, 30.5], [-Z - 2.4, 30.5]], 14), tubeZ(K.body, mx, my, [[-Z - 2.4, 31], [-Z - 13, 31.6]], 14), tubeZ(focusRing, mx, my, [[-Z - 13, 32.6], [-Z - 24, 32.6]], 14), tubeZ(K.body, mx, my, [[-Z - 24, 31.4], [-Z - 34, 30]], 14), tubeZ(K.dark, mx, my, [[-Z - 34, 24], [-Z - 34.8, 23]], 14), tubeZ(K.glass, mx, my, [[-Z - 34.6, 14], [-Z - 37, 7]], 9));
  return p;
}
export { move, rot, scale };
/** Khung lấy nét kiểu bốn góc. */
export const af = (x, y, w, h, c = K.orange, sw = 9, l = 0.28) => { const a = Math.min(w, h) * l; return `<path d="M${x} ${y + a}V${y}H${x + a}M${x + w - a} ${y}H${x + w}V${y + a}M${x + w} ${y + h - a}V${y + h}H${x + w - a}M${x + a} ${y + h}H${x}V${y + h - a}" fill="none" stroke="${c}" stroke-width="${sw}"/>`; };
/** Quang gánh trên vai trái phải cho nhân vật đứng. */
export const ganh = () => [limb(K.wood, [-104, 122, 4], [0, 130, 4], 3, 3.6, 5), limb(K.wood, [0, 130, 4], [104, 122, 4], 3.6, 3, 5), ...[-98, 98].flatMap((x) => [...[-20, 20].map((d) => limb(K.wood, [x, 123, 4], [x + d, 52, 4], 1.4, 1.4, 4)), loft("#c9a466", [ring(30, 20, 9, { x, z: 4 }), ring(54, 29, 9, { x, z: 4 })]), blob(C.leaf, 17, x, 60, 4)])];
/** Trời hoàng hôn trên biển, dải màu phẳng. sun: [x, y, r]. */
export const sunset = (w, h, hz, [sx, sy, r]) => `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="#e28a5c"/><rect x="-20" y="${hz * 0.34}" width="${w + 40}" height="${h}" fill="#eca468"/><rect x="-20" y="${hz * 0.64}" width="${w + 40}" height="${h}" fill="#f5c283"/><circle cx="${sx}" cy="${sy}" r="${r}" fill="#fff3d2"/><rect x="-20" y="${hz}" width="${w + 40}" height="${h}" fill="#a8695a"/><rect x="${sx - r * 0.8}" y="${hz + 12}" width="${r * 1.6}" height="9" fill="#f5c283"/><rect x="${sx - r * 0.5}" y="${hz + 34}" width="${r}" height="8" fill="#f5c283"/>`;

/* ---------- Trong nhà ---------- */
/** Đèn treo, bóng ở gốc, dây lên trên. */
export const pendant = (r = 46, cord = 200, c = C.teal) => [limb(K.ink, [0, r * 0.9, 0], [0, cord, 0], 1.6, 1.6, 4), loft(c, [ring(0, r, 10), ring(r * 0.62, r * 0.46, 10), ring(r * 0.9, r * 0.2, 10)]), blob("#ffe9a8", r * 0.42, 0, -r * 0.06, 0)];
/** Tách trắng trên đĩa trắng, có cà phê. */
export const cup = (c = "#ffffff") => [loft(c, [ring(0, 20, 10), ring(4, 34, 10)]), loft(c, [ring(4, 13, 10), ring(20, 21, 10), ring(32, 23, 10)]), loft("#5a3b2a", [ring(32, 20, 10), ring(32.6, 20, 10)]), limb(c, [21, 26, 0], [33, 22, 0], 3, 3, 5), limb(c, [33, 22, 0], [20, 12, 0], 3, 3, 5)];
/** Thư mục giấy đứng, mặt trước nghiêng, ảnh thò lên. */
export const folder = (c = C.mustard, d = "#c9972f") => [box(d, [-80, 80], [0, 112], [-10, -6]), box(d, [-80, -22], [110, 126], [-10, -6]), box("#ffffff", [-64, 40], [20, 128], [-4, -2]), box("#cfe0e6", [-56, 32], [40, 120], [-2, -1]), box("#ffffff", [-40, 64], [16, 120], [2, 4]), box("#e9b98a", [-32, 56], [36, 112], [4, 5]), loft(c, [[[-82, 0, 6], [82, 0, 6], [82, 0, 11], [-82, 0, 11]], [[-86, 90, 22], [86, 90, 22], [86, 90, 27], [-86, 90, 27]]])];
/** Va li đứng. */
export const suitcase = (c = C.teal) => [box(c, [-34, 34], [8, 96], [-15, 15]), ...[-18, 0, 18].map((x) => box("#2f6b70", [x - 2, x + 2], [14, 90], [15, 17])), limb(K.metal, [-14, 96, 0], [-14, 128, 0], 2, 2, 4), limb(K.metal, [14, 96, 0], [14, 128, 0], 2, 2, 4), limb(K.ink, [-17, 129, 0], [17, 129, 0], 4, 4, 5), ...[-24, 24].map((x) => tubeZ(K.ink, x, 5, [[-6, 6], [6, 6]], 8))];
/** Ngôi sao năm cánh phẳng, trả chuỗi SVG. */
export const star = (x, y, r, c = K.orange) => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`; }).join(" ")}" fill="${c}"/>`;
/** Bộ lọc nhân màu theo ba kênh. */
export const tint = (id, r, g, b) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix values="${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0"/></filter>`;
