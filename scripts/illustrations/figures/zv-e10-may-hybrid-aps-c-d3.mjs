// Thẻ nhớ, đường dẫn thư mục và bốn file, mỗi file là một ô M1 đến M4.
import { svg, T, B, K, INK, M, draw } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const { C } = P, tabs = [C.teal, K.denim, C.rose, K.orange];
  const file = (i) => { const x = 40 + (i % 2) * 570, y = 376 + (i >> 1) * 170; return `<path d="M${x} ${y}H${x + 92}L${x + 122} ${y + 30}V${y + 144}H${x}Z" fill="${tabs[i]}"/><path d="M${x + 92} ${y}L${x + 122} ${y + 30}H${x + 92}Z" fill="#ffffff" opacity="0.55"/>` + T(`M${i + 1}`, x + 61, y + 104, { s: 54, w: 700, f: "#ffffff" }) + T(`CAMPR0${i + 1}P.DAT`, x + 148, y + 92, { s: 48, w: 700, f: INK, a: "start" }); };
  return svg("Thẻ nhớ nối tới thư mục giấy, đường dẫn PRIVATE, SONY, SETTING, E10. Bên trong là bốn file CAMPR01P.DAT đến CAMPR04P.DAT ứng với ô M1 đến M4.",
    `<rect x="0" y="0" width="1200" height="336" fill="${C.wall}"/><rect y="262" width="1200" height="74" fill="#c9a988"/>` + draw(M.sdCard(), { x: 132, y: 172, s: 3.4, yaw: -14, pitch: 6, contrast: 0.5 }) + `<path d="M258 172H330M304 146L332 172L304 198" fill="none" stroke="${K.orange}" stroke-width="12"/>` + draw(P.folder(), { x: 474, y: 286, s: 1.36, yaw: -8, pitch: 10, contrast: 0.5 }) +
    B("PRIVATE / SONY", 650, 142, { s: 56, a: "start" }) + B("/ SETTING / E10", 650, 216, { s: 56, a: "start" }) + [0, 1, 2, 3].map(file).join("") + T("Đuôi P là hệ PAL, đuôi N là hệ NTSC", 600, 756, { s: 44 }));
}
