// Tám phụ kiện định hình ánh sáng, cùng góc nhìn.
import { svg, B, draw, K, box } from "../kit.mjs";
import * as L from "../studio.mjs";
const O = [["Softbox", L.softbox(170, 122), 0.98], ["Octabox", L.octabox(92), 0.98], ["Beauty dish", L.beautyDish(78), 1], ["Magnum", L.magnum(62), 1.05], ["Parabol", L.para(104), 1], ["Lưới tổ ong", L.softbox(150, 122, { grid: true }), 1], ["V-flat", null], ["Flag", null]];
export default () => svg("Tám phụ kiện đèn: softbox, octabox, beauty dish, chóa Magnum, chảo parabol, lưới tổ ong, V-flat và flag",
  O.map(([ten, p, s], i) => { const x = 160 + (i % 4) * 295, y = 165 + Math.floor(i / 4) * 390; return (p ? draw(p, { x: x + 28, y, s: s * 1.02, yaw: -34, pitch: 10 }) : ten === "V-flat" ? draw(L.vflat("#f3f0e8", 100, 230), { x: x + 4, y: y + 125, s: 1, yaw: -22, pitch: 12 }) : draw([box("#23252b", [-70, 70], [-52, 52], [-3, 3]), box(K.key, [-3, 3], [-130, -52], [-3, 3]), box(K.key, [68, 128], [-3, 3], [-3, 3])], { x: x - 12, y: y - 5, s: 1.05, yaw: -28, pitch: 10 })) + B(ten, x, y + 200, { s: 48 }); }).join(""));
