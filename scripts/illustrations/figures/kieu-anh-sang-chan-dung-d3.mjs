// Butterfly có một đèn cao; clamshell thêm tấm hắt bên dưới để mở vùng bóng.
import { svg, B, T, draw } from "../kit.mjs";
import * as L from "../studio.mjs";
const tren = { az: 0, el: 46, size: 34, power: 1.3 };
const ben = (x, duoi) => draw(L.softbox(150, 110), { x: x + 60, y: 130, s: 0.95, yaw: 74, pitch: 0 }).replace("<g", `<g transform="rotate(38 ${x + 60} 130)"`) + (duoi ? draw(L.softbox(150, 90), { x: x + 60, y: 570, s: 0.95, yaw: 74, pitch: 0 }).replace("<g", `<g transform="rotate(-38 ${x + 60} 570)"`) : "");
export default () => svg("Butterfly dùng một đèn cao trước mặt nên có bóng dưới mũi và cằm, clamshell thêm nguồn sáng bên dưới nên bóng gần như tan hết",
  ben(20, false) + L.portraitBox(195, 40, 370, 590, [tren], { s: 1.34, bg: "#e4e6ea" }) + ben(620, true) + L.portraitBox(795, 40, 370, 590, [tren, { az: 0, el: -42, size: 60, power: 0.55 }], { s: 1.34, bg: "#e4e6ea", look: { catchlight: [[1, 7], [4.5, 7], [4.5, 3.5], [1, 3.5]] } })
  + B("Butterfly", 380, 704) + T("Bóng dưới mũi, cằm", 380, 764) + B("Clamshell", 980, 704) + T("Bóng được mở sáng", 980, 764));
