// Đăng ký Custom WB ngay tại bàn: chọn ô Custom, đưa khăn giấy trắng phủ kín khung, bấm giữa để lưu.
import { svg, T, B, K, draw, frame, limb } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P, wood = `<rect width="${w}" height="${h}" fill="#b98d69"/>${[90, 200, 310, 420].map((y) => `<rect y="${y}" width="${w}" height="5" fill="#a77c5a"/>`).join("")}`;
  const pick = `<rect width="${w}" height="${h}" fill="${C.wall}"/><rect y="330" width="${w}" height="170" fill="#b98d69"/>` + S.zvBack(185, 372, 2.95, S.wbMenu()) + draw(P.cup(), { x: 270, y: 462, s: 1.3, pitch: 26, contrast: 0.45 });
  // Nhìn từ trên: khăn trắng trên bàn, khung ngắm nằm gọn trong khăn, hai tay giữ mép
  const hand = (x, y, d) => draw([limb(K.skin, [0, 0, 0], [d * 10, -34, 0], 17, 20, 7), limb(K.orange, [d * 8, -30, 0], [d * 40, -150, 0], 27, 36, 7)], { x, y, s: 1, contrast: 0.45 });
  const cloth = `<g filter="url(#am)">${wood}<path d="M30 118L336 96L346 396L42 410Z" fill="#ffffff"/>${draw(P.cup(), { x: 296, y: 60, s: 1.5, pitch: 62, contrast: 0.45 })}${hand(78, 392, -1)}${hand(300, 384, 1)}</g>` + P.af(84, 160, 206, 150);
  const press = `<rect width="${w}" height="${h}" fill="${C.wall}"/>` + S.pressWheel(150, 236, 6.4);
  const col = (i, body, a, b) => frame(xs[i], 40, w, h, body) + B(a, xs[i] + w / 2, 628, { s: 52 }) + T(b, xs[i] + w / 2, 694);
  return svg("Ba bước đăng ký Custom WB trên ZV-E10 ngay tại bàn cà phê: chọn biểu tượng Custom trên màn hình, giữ khăn giấy trắng phủ kín khung ngắm, ngón tay bấm nút giữa bánh xe để lưu.",
    col(0, pick, "1. Custom", "Chọn ô 1 đến 3") + col(1, cloth, "2. Vùng trắng", "Phủ kín khung") + col(2, press, "3. Bấm giữa", "Đo rồi lưu"), { defs: P.tint("am", 1.04, 0.88, 0.66) });
}
