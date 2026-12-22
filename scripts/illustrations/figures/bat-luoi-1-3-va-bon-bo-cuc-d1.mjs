// Lưới 1/3 trên bãi biển: người đứng ở giao điểm phải, nhìn sang trái, phía trước chừa trống.
import { svg, T, B, K, M, draw, move, rot, box, frame, arrow } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 960, h = 610, { C } = P, q = { pitch: 9, contrast: 0.45 }, gx = [w / 3, (2 * w) / 3], gy = [h / 3, (2 * h) / 3];
  const sea = `<rect width="${w}" height="${h}" fill="${C.air}"/><rect y="${gy[1]}" width="${w}" height="${h}" fill="#7fb0bd"/><path d="M0 480L210 462L460 486L720 470L960 492V${h}H0Z" fill="#ecd9ae"/><path d="M0 480L210 462L460 486L720 470L960 492V506L720 484L460 500L210 476L0 494Z" fill="#ffffff"/>`;
  const line = (d) => `<path d="${d}" stroke="#ffffff" stroke-width="5" fill="none"/>`;
  return svg("Bãi biển chia lưới 1/3 thành chín ô. Cô gái đứng ở giao điểm bên phải, quay mặt sang trái, khoảng trống phía trước để thuyền và biển.",
    frame(120, 34, w, h, sea + draw(P.cloud(1.25), { ...q, x: 214, y: 116 }) + draw(P.cloud(0.8), { ...q, x: 470, y: 74 }) + draw(P.boat(C.brick), { ...q, x: 262, y: 420, s: 0.95, yaw: 200 }) + draw(P.palm(330), { ...q, x: 880, y: 560, s: 1.2 }) +
      line(`M${gx[0]} 0V${h}M${gx[1]} 0V${h}M0 ${gy[0]}H${w}M0 ${gy[1]}H${w}`) + draw(rot(M.person({ look: 26, style: "pony" }), "y", -62), { ...q, x: gx[1] + 4, y: 584, s: 2.2 }) +
      [[0, 0], [1, 0], [0, 1]].map(([i, j]) => `<circle cx="${gx[i]}" cy="${gy[j]}" r="12" fill="#ffffff"/>`).join("") + arrow([[520, 268], [350, 268]], K.orange, 26)) +
    `<circle cx="${120 + gx[1]}" cy="${34 + gy[0]}" r="17" fill="${K.orange}"/>` + B("Chủ thể ở giao điểm, chừa trống phía trước", 600, 726, { s: 50 }));
}
