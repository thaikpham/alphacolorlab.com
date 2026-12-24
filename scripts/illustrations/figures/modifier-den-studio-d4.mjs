// Hai cách giữ sáng khỏi tràn: lưới bó hẹp chùm sáng, flag chắn một phần chùm sáng.
import { svg, B, T, draw, K, M, box } from "../kit.mjs";
import * as L from "../studio.mjs";
const canh = (x, tia, den, them, a, b) => `<rect x="${x + 540}" y="40" width="20" height="600" fill="#cfd2d8"/>${tia}` + draw([...den, ...L.stand(330, -30)], { x: x + 70, y: 250, s: 1, yaw: 62, pitch: 5 }) + draw(M.person({ style: "pony", look: -20 }), { x: x + 370, y: 636, s: 1.85, yaw: -28, pitch: 4, contrast: 0.5 }) + them + `<path d="M${x} 640H${x + 560}" stroke="#cfd2d8" stroke-width="6"/>` + B(a, x + 290, 710) + T(b, x + 290, 768);
export default () => svg("Lưới tổ ong bó hẹp chùm sáng vào người mẫu, tấm flag đen chắn phần sáng rọi lên phông nền phía sau",
  canh(10, `<path d="M130 190L400 290V470L130 310Z" fill="${L.LIT}"/>`, L.softbox(130, 150, { grid: true }), "", "Lưới tổ ong", "Bó hẹp chùm sáng")
  + canh(620, `<path d="M740 190L870 176V214L1160 330V640L740 310Z" fill="${L.LIT}"/>`, L.softbox(130, 150), draw([box("#1f2126", [-4, 4], [0, 130], [-60, 60]), box(K.key, [-3, 3], [130, 200], [-3, 3])], { x: 872, y: 214, s: 1, yaw: 30, pitch: 4 }), "Flag", "Chắn sáng lên phông"));
