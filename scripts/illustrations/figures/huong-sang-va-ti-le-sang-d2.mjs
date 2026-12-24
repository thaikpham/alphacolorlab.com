// Tỉ lệ sáng: giữ bên sáng, giảm đèn phụ thì bên tối chìm dần.
import { svg, B, T } from "../kit.mjs";
import * as L from "../studio.mjs";
const box = (x, n, stop) => L.portraitBox(x, 40, 370, 560, [{ az: 62, el: 26, size: 36, power: 1.35 }], { s: 1.3, bg: "#e4e6ea", ambient: 1 / n, gamma: 0.52 }) + B(`${n}:1`, x + 185, 680, { s: 72 }) + T(`Chênh ${stop} stop`, x + 185, 748);
export default () => svg("Ba chân dung cùng bên sáng: tỉ lệ 2:1 bóng nhẹ, 4:1 bóng rõ, 8:1 nửa mặt gần như tối", box(20, 2, 1) + box(415, 4, 2) + box(810, 8, 3));
