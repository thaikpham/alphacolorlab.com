// Đo Custom trên ZV-E10: chọn ô Custom, cho giấy trắng phủ kín khung đo, bấm giữa, máy nhớ và trả màu đúng.
import { svg, B, K, INK, M, draw, move, rot, box, frame, onPlane } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 270, xs = [35, 615], ys = [28, 412], { C } = P, desk = `<rect width="${w}" height="${h}" fill="${C.wall}"/><rect y="196" width="${w}" height="80" fill="#c9a988"/>`;
  const v = { x: 275, y: 252, s: 3.5, yaw: 0, pitch: 8, contrast: 0.6 };
  // Biểu tượng Custom: ô đo nằm giữa hai tam giác
  const ico = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><rect x="-9" y="-20" width="18" height="18"/><path d="M-34 -4L-6 14L-34 32ZM34 -4L6 14L34 32Z"/></g>`;
  const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#8d929c"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; return `<path d="M${(x + Math.cos(a) * 21).toFixed(1)} ${(y + Math.sin(a) * 21).toFixed(1)}L${(x + Math.cos(a) * 30).toFixed(1)} ${(y + Math.sin(a) * 30).toFixed(1)}" stroke="#8d929c" stroke-width="6"/>`; }).join("")}`;
  const menu = `<rect width="300" height="202" fill="#24262b"/>${sun(46, 101)}<path d="M226 118a18 18 0 0 1 4 -36a24 24 0 0 1 45 4a16 16 0 0 1 2 32Z" fill="#8d929c"/><rect x="104" y="54" width="92" height="94" fill="${K.orange}"/>${ico(150, 95, 1, "#ffffff")}`;
  const one = desk + draw(P.zve10(), v) + onPlane(P.ZV_SCREEN, 300, 202, menu, v);
  // Giấy trắng dưới đèn vàng, khung đo nằm gọn trong giấy
  const warm = `<g filter="url(#vang)"><rect width="${w}" height="${h}" fill="#e9e3da"/>${draw(M.person({ look: 0 }), { x: 275, y: 356, s: 1.6, pitch: 6, contrast: 0.45 })}${draw([box("#ffffff", [-118, 118], [-48, 60], [0, 3]), ...[-1, 1].map((d) => box(K.skin, [d * 118 - 13, d * 118 + 13], [-26, 6], [2, 14]))], { x: 275, y: 212, s: 1.12, pitch: 0, contrast: 0.4 })}</g>` + `<rect x="209" y="160" width="132" height="88" fill="none" stroke="${K.orange}" stroke-width="9"/>`;
  // Cận cảnh bánh xe, ngón tay bấm nút giữa
  const z = { x: 275 - 38.5 * 6.6, y: 150 + 23 * 6.6, s: 6.6, yaw: 0, pitch: 6, contrast: 0.6 };
  const press = `<rect width="${w}" height="${h}" fill="${C.wall}"/>` + draw(P.zve10({ wheel: K.orange }), z) + draw(move(rot(rot(P.finger(46), "x", 22), "z", -118), 38.5, 23, 20), z);
  const good = `<rect width="300" height="202" fill="#e9e3da"/>${draw(M.person({ pose: "wave" }), { x: 150, y: 232, s: 0.98, yaw: -8, pitch: 6, contrast: 0.45 })}`;
  const four = desk + draw(P.zve10(), v) + onPlane(P.ZV_SCREEN, 300, 202, good, v) + `<circle cx="484" cy="62" r="40" fill="${K.orange}"/><path d="M464 63L479 78L506 47" fill="none" stroke="#ffffff" stroke-width="11"/>`;
  const cell = (i, body, t) => frame(xs[i % 2], ys[i >> 1], w, h, body) + B(t, xs[i % 2] + w / 2, ys[i >> 1] + h + 60, { s: 48 });
  return svg("Bốn bước đo Custom trên ZV-E10: chọn biểu tượng Custom trên màn hình, đưa tờ giấy trắng phủ kín khung đo, ngón tay bấm nút giữa bánh xe, máy ghi nhớ và ảnh trên màn hình hết ám vàng.",
    cell(0, one, "1. Chọn ô Custom") + cell(1, warm, "2. Đưa vùng trắng vào") + cell(2, press, "3. Bấm giữa để đo") + cell(3, four, "4. Máy ghi nhớ"), { defs: P.tint("vang", 1.05, 0.82, 0.52) });
}
