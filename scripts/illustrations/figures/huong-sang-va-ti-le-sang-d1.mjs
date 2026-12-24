// Sáu hướng đèn trên cùng một khuôn mặt.
import { svg, B, arrow, K } from "../kit.mjs";
import * as L from "../studio.mjs";
const O = [["Trước mặt", { az: 0, el: 6, power: 0.95 }, 0], ["Chéo 45°", { az: 45, el: 32, power: 1.4 }, 45], ["Ngang 90°", { az: 90, el: 6, power: 1.25 }, 90], ["Sau lưng", { az: 146, el: 20, power: 4.5 }, 146], ["Từ trên", { az: 8, el: 78, power: 1.5 }, "xuong"], ["Từ dưới", { az: 0, el: -52, power: 1.3 }, "len"]];
export default () => svg("Sáu chân dung cùng người mẫu với đèn trước mặt, chéo 45 độ, ngang 90 độ, sau lưng, từ trên và từ dưới",
  O.map(([ten, l, m], i) => { const x = 10 + (i % 3) * 400, y = 10 + Math.floor(i / 3) * 400; return L.portraitBox(x, y, 270, 320, [{ ...l, size: i === 3 ? 5 : 9 }], { s: 0.98, bg: i === 3 ? "#4b515d" : "#e4e6ea", step: 0.42, sub: 2 }) + (typeof m === "number" ? L.topMap(x + 330, y + 150, 48, [{ az: m }]) : m === "xuong" ? arrow([[x + 330, y + 90], [x + 330, y + 230]], K.orange) : arrow([[x + 330, y + 230], [x + 330, y + 90]], K.orange)) + B(ten, x + 135, y + 374, { s: 46 }); }).join(""));
