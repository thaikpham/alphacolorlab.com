// Ba kiểu lấy nét theo chủ thể: mèo ngồi yên thì khóa một lần, chim lúc đậu lúc bay thì máy tự đổi, chó chạy thì bám liên tục.
import { svg, T, B, K, M, draw, move, rot, box, frame, limb } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P;
  // Mèo trên bệ cửa sổ
  const room = `<rect width="${w}" height="${h}" fill="${C.wall}"/>` + draw([box(C.air, [-105, 105], [70, 330], [-70, -66]), box(K.white, [-120, -105], [60, 345], [-70, -50]), box(K.white, [105, 120], [60, 345], [-70, -50]), box(K.white, [-120, 120], [330, 345], [-70, -50]), box(K.white, [-120, 120], [58, 72], [-70, -46]), box(K.white, [-5, 5], [70, 330], [-66, -56]), box(K.white, [-150, 150], [-16, 0], [-70, 50]), ...move(P.pot(74), 112, 0, -8), ...move(rot(P.cat(), "y", -12), -18, 0, 0)], { x: 176, y: 396, s: 1.25, pitch: 9, contrast: 0.5 }) + `<rect y="444" width="${w}" height="56" fill="#d8c3a4"/>`;
  // Chim đậu trên cành rồi bay lên
  const branch = [limb(K.wood, [-190, -48, 0], [30, -40, 0], 11, 6, 6), limb(K.wood, [-70, -44, 0], [-20, -86, 10], 5, 2), P.blob(C.leaf, 40, -176, -8, -10), P.blob(C.leaf, 26, -128, -66, 14), P.blob(K.moss, 18, 38, -36, 0)];
  const sky = `<rect width="${w}" height="${h}" fill="${C.air}"/>` + draw(move(M.peak(230, 190, "#b9c4c2", 5), 0, 0, 0), { x: 280, y: 540, s: 1, pitch: 6, contrast: 0.35 }) + draw([...branch, ...move(rot(P.perched(), "y", -24), -52, 0, 0)], { x: 180, y: 372, s: 1.12, pitch: 8, contrast: 0.5 }) + draw(M.bird(), { x: 262, y: 142, s: 1.2, yaw: -30, pitch: 6, contrast: 0.5 });
  // Chó đuổi bóng trong công viên
  const park = `<rect width="${w}" height="${h}" fill="${C.air}"/>` + draw([P.lawn(), ...move(P.tree(210), -150, 0, -200), ...move(P.tree(170), 178, 0, -250), ...move(P.tree(130), 40, 0, -330), ...move(P.bench(110), 84, 0, -150)], { x: 185, y: 356, s: 1, pitch: 17, contrast: 0.5 });
  const run = `<g id="run">${draw(P.dog({ run: true }), { x: 0, y: 0, s: 1.5, yaw: 58, pitch: 10, contrast: 0.5 })}</g>`;
  const col = (i, body, a, b) => frame(xs[i], 40, w, h, body) + B(a, xs[i] + w / 2, 628, { s: 54 }) + T(b, xs[i] + w / 2, 694);
  return svg("Ba kiểu lấy nét: AF một lần khóa nét vào con mèo ngồi yên; AF tự động đổi kiểu khi con chim từ đậu chuyển sang bay; AF liên tục bám theo con chó đang chạy.",
    col(0, room + P.af(82, 236, 146, 172), "AF một lần", "Vật đứng yên") +
    col(1, sky + P.af(52, 304, 160, 116) + P.af(168, 34, 184, 166) + `<path d="M150 288Q150 232 186 210" fill="none" stroke="${K.orange}" stroke-width="8" stroke-dasharray="16 12"/>`, "AF tự động", "Lúc yên, lúc bay") +
    col(2, park + `<use href="#run" x="42" y="372" opacity="0.28"/><use href="#run" x="118" y="410" opacity="0.5"/><use href="#run" x="218" y="456"/>` + draw([P.blob(K.white, 15)], { x: 336, y: 440, s: 1.1 }) + P.af(128, 304, 180, 172), "AF liên tục", "Vật đang chạy"), { defs: run });
}
