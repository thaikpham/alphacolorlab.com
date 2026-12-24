// Cùng một softbox: đặt gần thì chiếm góc rộng nên bóng mềm, đặt xa thì góc hẹp nên bóng cứng.
import { svg, B, T, draw } from "../kit.mjs";
import * as L from "../studio.mjs";
const hang = (y, bx, size) => { const fx = 850, fy = y + 170; return `<path d="M${bx + 26} ${fy - 104}L${fx} ${fy}L${bx + 26} ${fy + 104}Z" fill="${L.LIT}"/>` + draw(L.softbox(150, 200), { x: bx - 30, y: fy, s: 1, yaw: 66, pitch: 0 }) + L.portraitBox(810, y, 340, 350, [{ az: -58, el: 18, size, power: 1.35 }], { s: 1.08, dy: 6 }); };
export default () => svg("Cùng một softbox: đặt gần thì nguồn sáng chiếm góc rộng và bóng mềm, đặt xa thì góc hẹp và bóng cứng",
  hang(20, 600, 78) + hang(420, 110, 10) + B("Đặt gần", 40, 150, { a: "start" }) + T("Góc rộng,", 40, 212, { a: "start" }) + T("bóng mềm", 40, 268, { a: "start" }) + B("Đặt xa", 330, 432, { a: "start" }) + T("Góc hẹp, bóng cứng", 330, 494, { a: "start" }));
