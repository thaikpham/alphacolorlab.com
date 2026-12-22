// Bậc thang tốc độ: máy gắn flash đứng ở bậc 1/160, rào chắn không cho lên bậc nhanh hơn.
import { svg, T, B, K, INK, frame, draw, box } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 1140, h = 580, { C } = P, bw = 285, top = [470, 385, 300, 215], cs = ["#8fbf8a", K.orange, "#b4b8c1", "#9ea3ae"], ts = ["1/60", "1/160", "1/250", "1/500"];
  const bac = top.map((y, i) => `<path d="M${i * bw} ${y}H${(i + 1) * bw}V${h}H${i * bw}Z" fill="${cs[i]}"/><path d="M${i * bw} ${y}L${i * bw + 26} ${y - 26}H${(i + 1) * bw + (i < 3 ? 0 : 26)}V${y}Z" fill="#ffffff" opacity="0.45"/>` + T(ts[i], i * bw + bw / 2, 556, { s: 54, w: 700, f: i === 1 ? "#ffffff" : INK })).join("");
  const rao = [box(K.white, [-7, 7], [0, 104], [-60, -48]), box(K.white, [-7, 7], [0, 104], [48, 60]), box("#e2483d", [-6, 6], [70, 98], [-66, 66]), box(K.white, [-7, 7], [71, 97], [-22, 22])];
  return svg("Bốn bậc thang ghi 1/60, 1/160, 1/250 và 1/500. Máy ZV-E10 gắn đèn flash đứng ở bậc 1/160 màu cam, rào chắn đỏ trắng đặt trước bậc 1/250.",
    frame(30, 30, w, h, `<rect width="${w}" height="${h}" fill="${C.air}"/>${draw(P.cloud(1.4), { x: 190, y: 130, contrast: 0.4 })}` + bac + draw(S.flashCam(), { x: 418, y: 376, s: 1.62, yaw: 202, pitch: 9, contrast: 0.55 }) + draw(rao, { x: 598, y: 294, s: 1, yaw: 26, pitch: 10, contrast: 0.45 })) +
    B("1/160 s hoặc chậm hơn khi dùng flash", 600, 696, { s: 54, f: K.orange }) + T("ZV-E10 và A6400, đèn do Sony sản xuất", 600, 760, { s: 44 }));
}
