// Từng đèn riêng rồi cả ba đèn cùng lúc.
import { svg, B, T } from "../kit.mjs";
import * as L from "../studio.mjs";
const key = { az: 42, el: 34, size: 28, power: 1.35 }, fill = { az: -34, el: 6, size: 70, power: 0.42 }, kick = { az: -142, el: 16, size: 12, power: 4.5 };
export default () => svg("Bốn chân dung: chỉ key light, chỉ fill light, chỉ kicker và cả ba đèn cùng lúc",
  [["Key", "Tạo khối", [key]], ["Fill", "Nâng vùng tối", [fill]], ["Kicker", "Viền sáng", [kick]], ["Cả ba", "Khối, tách nền", [key, fill, kick]]].map(([a, b, l], i) => { const x = 10 + i * 298; return L.portraitBox(x, 40, 286, 560, l, { s: 1.08, bg: "#4b515d", ambient: 0.03, step: 0.17, gamma: 0.6 }) + B(a, x + 143, 680) + T(b, x + 143, 742, { s: 42 }); }).join(""));
