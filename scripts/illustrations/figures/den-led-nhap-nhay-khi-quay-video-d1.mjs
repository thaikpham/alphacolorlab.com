// Phòng tập dưới đèn LED: màn trập 1/50 s ôm trọn hai nhịp đèn, 1/125 s ôm lẻ nhịp nên ảnh có sọc.
import { svg, T, B, K, frame, draw, M } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 380, xs = [35, 615], { C } = P, q = { pitch: 8, contrast: 0.5 };
  const phong = `<g id="ph"><rect width="${w}" height="${h}" fill="#cfd9d2"/><rect x="34" y="96" width="150" height="150" fill="#ffffff"/><rect x="44" y="106" width="130" height="130" fill="#a9c6cf"/><rect y="288" width="${w}" height="100" fill="#c9a07a"/><rect y="280" width="${w}" height="9" fill="#ffffff"/><rect x="150" y="22" width="250" height="20" fill="#ffffff"/><rect x="150" y="14" width="250" height="8" fill="${K.metal}"/><path d="M190 340H440L470 372H160Z" fill="${C.teal}"/>${draw(M.person({ pose: "wave" }), { ...q, x: 312, y: 356, s: 1.42, yaw: -10 })}${draw(P.pot(100), { ...q, x: 480, y: 330, s: 1 })}${draw(P.cat({ c: "#8d8a86" }), { ...q, x: 104, y: 344, s: 0.95, yaw: 26 })}</g>`;
  const soc = Array.from({ length: 5 }, (_, i) => `<rect y="${-22 + i * 84}" width="${w}" height="40" fill="#24262b" opacity="0.4"/>`).join("");
  // Nhịp đèn: mỗi chu kỳ 10 ms rộng 110; thanh cam là khoảng màn trập mở
  const nhip = (x, ms) => { const c = 110, bw = (ms / 10) * c, x0 = 55; let d = `M0 96`; for (let i = 0; i < 5; i++) for (let j = 0; j <= 10; j++) d += `L${i * c + j * 11} ${(96 - 78 * Math.sin((j / 10) * Math.PI)).toFixed(1)}`; return `<svg x="${x}" y="440" width="${w}" height="140"><rect width="${w}" height="140" fill="#f3efe6"/><rect x="${x0}" width="${bw}" height="140" fill="${K.orange}" opacity="0.26"/><path d="${d}V96Z" fill="${C.mustard}"/><rect x="${x0}" y="108" width="${bw}" height="16" fill="${K.orange}"/></svg>`; };
  return svg("Cô gái vẫy tay trong phòng dưới đèn LED. Với màn trập 1/50 giây, thanh cam ôm trọn hai nhịp đèn và hình sạch. Với 1/125 giây, thanh cam ngắn hơn một nhịp và hình có các dải ngang tối.",
    frame(xs[0], 40, w, h, `<use href="#ph"/>`) + frame(xs[1], 40, w, h, `<use href="#ph"/>${soc}`) + nhip(xs[0], 20) + nhip(xs[1], 8) +
    B("1/50 s: khớp nhịp", xs[0] + w / 2, 660, { s: 54, f: K.orange }) + T("Trọn hai nhịp đèn", xs[0] + w / 2, 726) + B("1/125 s: lệch nhịp", xs[1] + w / 2, 660, { s: 54 }) + T("Có thể có dải sáng tối", xs[1] + w / 2, 726), { defs: phong });
}
