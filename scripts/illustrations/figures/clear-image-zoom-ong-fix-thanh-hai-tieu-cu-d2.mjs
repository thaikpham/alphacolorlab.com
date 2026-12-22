// Hồ có tháp và cầu đỏ: khung lớn là full-frame của A7C II, khung cam ở giữa là vùng APS-C.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 900, h = 600, x = 150, y = 30, iw = w / 1.5, ih = h / 1.5, ix = (w - iw) / 2, iy = (h - ih) / 2;
  return svg("Cảnh hồ nước có ngọn tháp trên đảo, cầu đỏ và hàng cây, chụp ở khung full-frame. Khung cam nhỏ hơn ở giữa là vùng APS-C, chỉ lấy ngọn tháp và một phần cầu.",
    frame(x, y, w, h, S.lake() + `<path d="M0 0H${w}V${h}H0ZM${ix} ${iy}V${iy + ih}H${ix + iw}V${iy}Z" fill="#24262b" opacity="0.28" fill-rule="evenodd"/><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="none" stroke="${K.orange}" stroke-width="12"/>`) +
    T("Full-frame", x + 26, y + 60, { s: 48, w: 700, f: "#ffffff", a: "start" }) + `<rect x="${x + ix}" y="${y + iy}" width="196" height="70" fill="${K.orange}"/>` + T("APS-C", x + ix + 98, y + iy + 52, { s: 48, w: 700, f: "#ffffff" }) + B("Ống 50 mm cho góc nhìn như khoảng 75 mm", 600, 718, { s: 50, f: INK }));
}
