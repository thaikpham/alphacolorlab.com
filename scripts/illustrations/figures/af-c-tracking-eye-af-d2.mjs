// Hai cách Eye AF: qua menu thì máy tìm mắt trong và quanh vùng lấy nét, qua nút tùy chỉnh thì tìm trên cả khung. Phần sáng là nơi máy tìm.
import { svg, T, B, K, M, draw, move, rot, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P;
  const room = `<rect width="${w}" height="${h}" fill="${C.wall}"/>` + draw([
    box(C.air, [70, 250], [150, 330], [-122, -118]), box(K.white, [58, 70], [138, 342], [-122, -106]), box(K.white, [250, 262], [138, 342], [-122, -106]), box(K.white, [58, 262], [330, 342], [-122, -106]), box(K.white, [58, 262], [138, 150], [-122, -100]), box(K.white, [156, 164], [150, 330], [-118, -110]),
    box("#c9a988", [-320, 320], [-12, 0], [-122, 200]), box(C.teal, [40, 262], [0, 46], [-90, -10]), box(C.teal, [40, 262], [46, 104], [-90, -66]), box(C.teal, [26, 46], [0, 68], [-90, -10]), box(C.teal, [256, 276], [0, 68], [-90, -10]), box(C.mustard, [196, 244], [48, 90], [-62, -48]),
    ...move(P.pot(120), -238, 0, -70), box(K.wood, [-130, -40], [190, 262], [-122, -116]), box(C.cream, [-122, -48], [198, 254], [-116, -114])], { x: 268, y: 430, s: 1, pitch: 9, contrast: 0.45 }) + draw(move(rot(P.cat({ c: "#d59a5b" }), "y", -24), 0, 0, 0), { x: 412, y: 418, s: 1.1, pitch: 9, contrast: 0.5 }) + draw(M.person({ look: 6 }), { x: 178, y: 676, s: 2.35, yaw: 12, pitch: 7, contrast: 0.5 });
  const eye = P.af(199, 315, 58, 58, K.orange, 8, 0.34);
  // Vùng lấy nét ôm mặt; ngoài vùng tối đi
  const zone = [66, 176, 226, 226], [x, y, a, b] = zone;
  const dim = `<path d="M0 0H${w}V${h}H0ZM${x} ${y}V${y + b}H${x + a}V${y}Z" fill="#1d1e22" fill-opacity="0.5"/><rect x="${x}" y="${y}" width="${a}" height="${b}" fill="none" stroke="#ffffff" stroke-width="7"/>`;
  return svg("Cùng một căn phòng. Bên trái, qua Face/Eye AF Set., máy tìm mắt trong và quanh vùng lấy nét. Bên phải, giữ nút Eye AF thì máy tìm mắt trên cả khung.",
    frame(xs[0], 40, w, h, `<use href="#room"/>${dim}${eye}`) + frame(xs[1], 40, w, h, `<use href="#room"/><rect x="5" y="5" width="${w - 10}" height="${h - 10}" fill="none" stroke="${K.orange}" stroke-width="10"/>${eye}`) +
    B("Face/Eye AF Set.", xs[0] + w / 2, 632, { s: 54 }) + T("Tìm quanh vùng lấy nét", xs[0] + w / 2, 700) + B("Nút Eye AF", xs[1] + w / 2, 632, { s: 54 }) + T("Tìm trên cả khung", xs[1] + w / 2, 700), { defs: `<g id="room">${room}</g>` });
}
