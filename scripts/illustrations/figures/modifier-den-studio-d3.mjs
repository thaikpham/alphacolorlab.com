// V-flat đặt ở phía tối: mặt trắng hắt sáng vào bóng, mặt đen làm bóng sâu hơn.
import { svg, B, T, draw } from "../kit.mjs";
import * as L from "../studio.mjs";
const key = { az: 62, el: 26, size: 34, power: 1.3 };
export default () => svg("V-flat đặt bên phía tối của khuôn mặt: mặt trắng làm vùng bóng sáng lên, mặt đen làm vùng bóng sâu hơn",
  [["Mặt trắng", "Bóng sáng lên", [key, { az: -75, el: 0, size: 80, power: 0.42 }], 0.16, L.vflat("#f6f3ea", 90, 470)], ["Mặt đen", "Bóng sâu hơn", [key], 0.03, L.vflat("#1f2126", 90, 470, "#e9e6de")]].map(([a, b, l, ambient, v], i) => { const x = 10 + i * 600; return `<rect x="${x}" y="30" width="580" height="620" fill="#dcdfe5"/>` + draw(v, { x: x + 62, y: 640, s: 1.12, yaw: 62, pitch: 6 }) + L.portraitBox(x + 170, 30, 410, 620, l, { s: 1.5, ambient, gamma: 0.6 }) + B(a, x + 290, 718) + T(b, x + 290, 776); }).join(""));
