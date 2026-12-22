// Nhìn từ bên hông: mặt trời sau lưng người gánh hàng, máy đặt sát đất ngước lên, vòng đo chỉ vào trời cạnh mặt trời.
import { svg, T, B, K, INK, M, draw, move, rot, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 1140, h = 560, q = { pitch: 7, contrast: 0.5 };
  const dark = `<filter id="den" color-interpolation-filters="sRGB"><feColorMatrix values="0.1 0 0 0 0.05 0 0.1 0 0 0.045 0 0 0.1 0 0.07 0 0 0 1 0"/></filter>`;
  const sand = `<path d="M-10 470L240 462L430 440L600 424L770 442L960 464L1150 470V${h + 10}H-10Z" fill="#6d4a4a"/>`;
  const girl = draw([...M.person(), ...P.nonla(), ...P.ganh()], { ...q, x: 590, y: 432, s: 1.62, yaw: 0 });
  const cam = draw(rot(rot(move(P.zve10(), 0, -32, 0), "y", -72), "z", 28), { ...q, x: 176, y: 414, s: 1.7, contrast: 0.62 });
  return svg("Bãi biển lúc hoàng hôn nhìn từ bên hông: máy ảnh đặt sát cát và ngước lên, người gánh hàng đứng giữa thành bóng đen, mặt trời ở phía sau, vòng đo màu cam nằm ở vùng trời cạnh mặt trời.",
    frame(30, 30, w, h, P.sunset(w, h, 400, [964, 320, 88]) + sand + `<path d="M262 356L716 151" stroke="#ffffff" stroke-width="7" stroke-dasharray="20 14"/>` + `<g filter="url(#den)">${girl}</g>` + cam + `<circle cx="768" cy="130" r="52" fill="none" stroke="#ffffff" stroke-width="20"/><circle cx="768" cy="130" r="52" fill="none" stroke="${K.orange}" stroke-width="12"/>` + T("Đo vào trời", 842, 146, { s: 50, w: 700, f: INK, a: "start" })) +
    B("Máy đặt thấp", 206, 672, { s: 50 }) + T("Ngước lên", 206, 734) + B("Chủ thể", 620, 672, { s: 50 }) + T("Đứng ở giữa", 620, 734) + B("Mặt trời", 994, 672, { s: 50 }) + T("Phía sau lưng", 994, 734), { defs: dark });
}
