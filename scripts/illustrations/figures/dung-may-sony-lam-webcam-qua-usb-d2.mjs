// Ba trạng thái: chưa cắm cáp, đã cắm và chờ, đang phát hình vào ứng dụng.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805];
  const cap = (d) => `<path d="${d}" fill="none" stroke="${K.orange}" stroke-width="10"/>`;
  const cho = `<rect width="420" height="270" fill="#3a3d45"/><circle cx="210" cy="112" r="42" fill="#7c818d"/><path d="M130 226Q134 164 210 164T290 226Z" fill="#7c818d"/>`;
  const col = (i, scr, wire, a, b, c = INK) => frame(xs[i], 40, w, h, S.desk(w, h, 206) + S.lap(185, 236, 1.5, scr) + wire + S.tripodCam(110, 458, 1.25)) + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694);
  return svg("Ba trạng thái USB Streaming trên ZV-E10. Not Connect: cáp cam còn nằm trên bàn. Standby: cáp đã nối máy ảnh với máy tính, màn hình còn trống. Output: màn hình máy tính hiện hình cô gái.",
    col(0, cho, cap("M206 470C250 420 300 490 330 430") + `<rect x="190" y="458" width="30" height="24" fill="${K.dark}"/><rect x="318" y="408" width="24" height="30" fill="${K.dark}"/>`, "Not Connect", "Chưa cắm cáp") + col(1, cho, cap("M130 356C250 350 330 380 312 240"), "Standby", "Đã cắm, đang chờ") + col(2, S.meeting(true), cap("M130 356C250 350 330 380 312 240"), "Output", "Đang phát hình", K.orange));
}
