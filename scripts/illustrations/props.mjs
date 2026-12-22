// Đạo cụ và bối cảnh low poly: chó, mèo, chim đậu, cây tròn, nhà, ghế, hoa, bọ rùa, ngón tay, máy ZV-E10.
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
