// Cùng một lần mở màn trập: đèn chớp chỉ sáng một khoảnh khắc nên người đứng nét, LED sáng suốt nên người nhòe.
import { svg, B, T, draw, K, M } from "../kit.mjs";
import * as L from "../studio.mjs";
const chay = (x, y) => draw(M.person({ pose: "run", style: "pony", look: -30 }), { x, y, s: 1.45, yaw: 52, pitch: 4 });
const hang = (y, sang, nguoi, ten, y1) => `<rect x="60" y="${y + 60}" width="640" height="190" fill="#eceef2"/>${sang}<path d="M20 ${y + 250}H740" stroke="${K.key}" stroke-width="5"/>${nguoi}` + B(ten, 60, y + 32, { a: "start" }) + T(y1, 380, y + 310);
export default () => svg("Trong cùng thời gian màn trập mở, đèn chớp lóe một vạch rất ngắn nên người chạy đứng nét, đèn LED sáng đều nên người chạy bị nhòe",
  hang(30, `<path d="M352 280L372 104L392 280Z" fill="${K.orange}"/>`, `<use href="#chay"/>`, "Đèn chớp", "Lóe rồi tắt")
  + hang(420, `<rect x="60" y="560" width="640" height="110" fill="${L.LIT}"/><path d="M60 560H700" stroke="${K.orange}" stroke-width="8"/>`, [[890, 0.22], [925, 0.3], [960, 0.4], [995, 0.4]].map(([x, o]) => `<use href="#chay" x="${x - 960}" y="390" opacity="${o}"/>`).join(""), "Đèn LED", "Sáng suốt lúc màn trập mở")
  + T("Người chạy nét", 960, 384) + T("Người chạy nhòe", 960, 774), { defs: `<g id="chay">${chay(960, 320)}</g>` });
