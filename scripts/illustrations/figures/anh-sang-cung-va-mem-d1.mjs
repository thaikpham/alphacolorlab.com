// Cùng hướng đèn: nguồn nhỏ cho mép bóng sắc, nguồn lớn cho mép bóng tan dần.
import { svg, B, T, draw } from "../kit.mjs";
import * as L from "../studio.mjs";
const key = { az: 40, el: 34, power: 1.45 };
export default () => svg("Hai chân dung cùng hướng đèn: đèn nhỏ cho bóng mũi có mép sắc, softbox lớn cho bóng mũi tan dần",
  L.portraitBox(20, 90, 400, 520, [{ ...key, size: 3 }], { s: 1.42 }) + L.portraitBox(610, 90, 400, 520, [{ ...key, size: 62 }], { s: 1.42 })
  + draw(L.reflector(30), { x: 520, y: 150, s: 1, yaw: -62, pitch: 22 }) + draw(L.softbox(190, 190), { x: 1120, y: 200, s: 1, yaw: -52, pitch: 18 })
  + B("Nguồn nhỏ", 290, 690) + T("Mép bóng sắc", 290, 752) + B("Nguồn lớn", 880, 690) + T("Mép bóng tan dần", 880, 752));
