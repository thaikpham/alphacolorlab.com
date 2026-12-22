// Hai xe máy ngang nhau làm mắt lưỡng lự; một chiếc lớn và nét, chiếc kia nhỏ ở xa thì ảnh có hướng.
import { svg, T, B, K, draw, move, box, frame, blurDef } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 12, contrast: 0.5 };
  const wall = `<rect x="-60" y="-60" width="${w + 120}" height="${h + 120}" fill="#e6c77f"/>` + draw([box(C.path, [-420, 420], [-12, 0], [-150, 520]), box("#d8b566", [-420, 420], [0, 26], [-156, -150]), box(K.wood, [-70, 70], [0, 200], [-156, -150]), box("#6d4c35", [-60, -3], [6, 192], [-150, -147]), box("#6d4c35", [3, 60], [6, 192], [-150, -147]), box(C.teal, [-230, -130], [92, 190], [-156, -150]), box(C.teal, [130, 230], [92, 190], [-156, -150]), ...move(P.pot(70), 112, 0, -110)], { ...q, x: 275, y: 336, s: 1 }) + draw([...move(P.lantern(C.brick, 24), -108, 0, 0), ...move(P.lantern(C.brick, 24), 108, 0, 0)], { ...q, x: 275, y: 62, s: 1 });
  return svg("Bên trái, hai xe tay ga bằng nhau đứng cạnh nhau, ảnh bị chia đôi. Bên phải, một xe lớn trong khung lấy nét, chiếc kia nhỏ và mờ ở xa, ảnh có một chủ thể rõ.",
    frame(xs[0], 40, w, h, `<use href="#wall"/>` + draw(P.scooter(C.teal), { ...q, x: 146, y: 424, s: 1.5, yaw: -28 }) + draw(P.scooter(K.orange), { ...q, x: 410, y: 424, s: 1.5, yaw: -28 })) +
    frame(xs[1], 40, w, h, `<g filter="url(#soft)"><use href="#wall"/>${draw(P.scooter(C.teal), { ...q, x: 474, y: 330, s: 0.78, yaw: -28 })}</g>` + draw(P.scooter(K.orange), { ...q, x: 206, y: 456, s: 2.05, yaw: -28 }) + P.af(28, 188, 356, 282)) +
    B("Hai xe ngang nhau", xs[0] + w / 2, 632, { s: 52 }) + T("Mắt không biết nhìn đâu", xs[0] + w / 2, 700) + B("Một xe làm chính", xs[1] + w / 2, 632, { s: 52 }) + T("Xe kia nhỏ, ở xa", xs[1] + w / 2, 700), { defs: `<g id="wall">${wall}</g>` + blurDef("soft", 4) });
}
