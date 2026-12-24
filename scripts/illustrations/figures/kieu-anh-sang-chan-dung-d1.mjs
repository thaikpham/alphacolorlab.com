// Bốn kiểu sáng cơ bản và vị trí đèn nhìn từ trên.
import { svg, B, T } from "../kit.mjs";
import * as L from "../studio.mjs";
const O = [["Butterfly", { az: 0, el: 50 }, "Bóng cân"], ["Loop", { az: 35, el: 32 }, "Bóng chéo"], ["Rembrandt", { az: 45, el: 40 }, "Tam giác sáng"], ["Split", { az: 90, el: 4 }, "Nửa mặt tối"]];
export default () => svg("Bốn kiểu sáng chân dung: butterfly bóng dưới mũi, loop bóng chéo ngắn, Rembrandt tam giác sáng trên má, split nửa mặt tối",
  O.map(([a, l, b], i) => { const x = 10 + i * 298; return L.portraitBox(x, 20, 286, 370, [{ ...l, size: 5, power: 1.4 }], { s: 1.04, bg: "#e4e6ea", step: 0.17 }) + L.topMap(x + 143, 530, 76, [{ az: l.az }]) + B(a, x + 143, 716, { s: 48 }) + T(b, x + 143, 772, { s: 42 }); }).join(""));
