// Cùng vị trí đèn, đổi phụ kiện: mép bóng từ sắc sang mềm.
import { svg, B, T, draw } from "../kit.mjs";
import * as L from "../studio.mjs";
const O = [["Magnum", "Bóng sắc", 3, L.magnum(56), 0.92], ["Beauty dish", "Bóng vừa", 26, L.beautyDish(70), 0.92], ["Octabox lớn", "Bóng tan", 74, L.octabox(100), 0.92]];
export default () => svg("Cùng một vị trí đèn: chóa Magnum cho bóng sắc, beauty dish cho bóng vừa, octabox lớn cho bóng tan dần",
  O.map(([a, b, size, p, s], i) => { const x = 20 + i * 395; return draw(p, { x: x + 215, y: 110, s, yaw: -36, pitch: 24 }) + L.portraitBox(x, 225, 370, 440, [{ az: 38, el: 36, size, power: 1.45 }], { s: 1.16, bg: "#e4e6ea" }) + B(a, x + 185, 722, { s: 50 }) + T(b, x + 185, 780); }).join(""));
