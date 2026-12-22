// Một bàn làm việc, ba bước: đánh sao trên máy ảnh, đặt tên thư mục khi chép thẻ, chọn hai vòng trên máy tính.
import { svg, T, B, K, M, draw, move, rot, box, frame, onPlane, picDef, pic } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 1140, h = 520, { C } = P, q = { pitch: 12, contrast: 0.5 };
  const cam = { x: 182, y: 436, s: 2.6, yaw: 0, pitch: 10, contrast: 0.6 }, lap = { x: 936, y: 408, s: 1.86, yaw: 0, pitch: 12, contrast: 0.5 };
  const screen = `<rect width="300" height="202" fill="#24262b"/><svg x="0" y="0" width="300" height="146" viewBox="0 20 288 140" preserveAspectRatio="xMidYMid slice">${pic(0, 0, 288)}</svg>` + [0, 1, 2, 3, 4].map((i) => P.star(54 + i * 48, 175, 21, i < 4 ? K.orange : "#6b6f79")).join("");
  const cell = (i) => { const x = 14 + (i % 3) * 133, y = 14 + Math.floor(i / 3) * 124, bad = i === 1 || i === 3 || i === 5; return `<g opacity="${bad ? 0.4 : 1}"><svg x="${x}" y="${y}" width="124" height="112" viewBox="40 0 212 192" preserveAspectRatio="xMidYMid slice">${pic(0, 0, 288)}</svg></g>` + (bad ? `<path d="M${x + 34} ${y + 28}L${x + 90} ${y + 84}M${x + 90} ${y + 28}L${x + 34} ${y + 84}" stroke="#ffffff" stroke-width="11"/>` : i === 4 ? `<rect x="${x}" y="${y}" width="124" height="112" fill="none" stroke="${K.orange}" stroke-width="12"/>` : ""); };
  const grid = `<rect width="420" height="270" fill="#24262b"/>` + [0, 1, 2, 3, 4, 5].map(cell).join("");
  const wall = `<rect width="${w}" height="${h}" fill="${C.wall}"/><rect y="352" width="${w}" height="180" fill="#b98d69"/><rect y="352" width="${w}" height="12" fill="#d2a987"/>`;
  const deco = draw([box(K.wood, [-150, 150], [0, 8], [-24, 24]), ...move(P.pot(60), -96, 8, 0), box(C.brick, [-40, -26], [8, 74], [-16, 16]), box(C.teal, [-24, -8], [8, 84], [-16, 16]), box(C.mustard, [-6, 8], [8, 66], [-16, 16]), ...move(P.scale(P.cat({ c: "#d59a5b" }), 0.8), 78, 8, 0)], { ...q, x: 560, y: 158, s: 1 });
  return svg("Bàn làm việc có ba thứ theo thứ tự: máy ZV-E10 hiện ảnh kèm hàng sao, thư mục giấy có ảnh và thẻ nhớ, máy tính hiện lưới sáu ảnh trong đó ba ảnh bị gạch và một ảnh có viền cam.",
    frame(30, 30, w, h, wall + deco + draw(P.zve10(), cam) + onPlane(P.ZV_SCREEN, 300, 202, screen, cam) + draw(P.folder(), { ...q, x: 546, y: 440, s: 1.55, yaw: -8 }) + draw(rot(M.sdCard(), "z", -14), { ...q, x: 664, y: 420, s: 1.25, yaw: -8 }) + draw(M.laptop(), lap) + onPlane(M.LAPTOP, 420, 270, grid, lap)) +
    B("1. Đánh sao", 212, 638, { s: 50 }) + T("Trên máy ảnh", 212, 702) + B("2. Đặt tên", 580, 638, { s: 50 }) + T("Khi chép thẻ", 580, 702) + B("3. Chọn hai vòng", 962, 638, { s: 50 }) + T("Trên máy tính", 962, 702), { defs: picDef() });
}
