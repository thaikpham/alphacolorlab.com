// Hai khổ cảm biến cùng tỉ lệ đặt trùng tâm: phần viền cam là chỗ ZV-E10 rộng hơn crop 1,6.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const k = 34, w = 23.5 * k, h = 15.6 * k, a = 22.3 * k, b = 14.9 * k, x = (1200 - w) / 2, y = 56, dx = (w - a) / 2, dy = (h - b) / 2;
  return svg("Ảnh cảnh hồ nằm trên khung cảm biến của ZV-E10. Một khung trắng nhỏ hơn đặt trùng tâm là khổ crop 1,6. Dải viền cam giữa hai khung là phần diện tích rộng hơn khoảng 10 phần trăm.",
    `<rect x="${x - 26}" y="${y - 26}" width="${w + 52}" height="${h + 52}" fill="${K.body}"/>` + frame(x, y, w, h, `<g transform="translate(-51 -40) scale(1.0)">${S.lake()}</g><path d="M0 0H${w}V${h}H0ZM${dx} ${dy}V${dy + b}H${dx + a}V${dy}Z" fill="${K.orange}" fill-rule="evenodd"/><rect x="${dx}" y="${dy}" width="${a}" height="${b}" fill="none" stroke="#ffffff" stroke-width="5"/>`) +
    B("Rộng hơn khoảng 10%", 600, 684, { s: 56, f: K.orange }) + T("Crop 1,5: 23,5 × 15,6 mm. Crop 1,6: 22,3 × 14,9 mm", 600, 748, { s: 44, f: INK }));
}
