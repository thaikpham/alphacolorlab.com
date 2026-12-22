// Silent Mode bật trên A7C II: máy khóa màn trập điện tử, tắt tiếng báo, không dùng được flash. Con mèo vẫn ngồi yên.
import { svg, T, B, K, INK, M, draw, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 540, h = 650, { C } = P, q = { pitch: 12, contrast: 0.5 };
  const room = `<rect width="${w}" height="${h}" fill="${C.wall}"/><rect y="430" width="${w}" height="240" fill="#b98d69"/><rect y="430" width="${w}" height="12" fill="#d2a987"/>` + draw(P.pendant(60, 200), { ...q, x: 140, y: 130, s: 1, pitch: -8 }) + draw(P.cat({ c: "#d59a5b" }), { ...q, x: 394, y: 452, s: 2.5, yaw: -14 }) + draw(M.camera("a7c"), { ...q, x: 196, y: 590, s: 2.35, yaw: 24, contrast: 0.62 });
  const slash = (x, y, r) => `<path d="M${x - r} ${y - r}L${x + r} ${y + r}" stroke="#f3efe6" stroke-width="18"/><path d="M${x - r} ${y - r}L${x + r} ${y + r}" stroke="${K.orange}" stroke-width="12"/>`;
  const lock = (x, y) => `<path d="M${x - 22} ${y - 4}V${y - 24}a22 22 0 0 1 44 0V${y - 4}" fill="none" stroke="${INK}" stroke-width="11"/><rect x="${x - 34}" y="${y - 6}" width="68" height="52" fill="${K.orange}"/>`;
  const speaker = (x, y) => `<path d="M${x - 40} ${y - 16}H${x - 16}L${x + 10} ${y - 40}V${y + 40}L${x - 16} ${y + 16}H${x - 40}Z" fill="${INK}"/><path d="M${x + 24} ${y - 20}Q${x + 38} ${y} ${x + 24} ${y + 20}" fill="none" stroke="${INK}" stroke-width="10"/>`;
  const bolt = (x, y) => `<path d="M${x + 14} ${y - 62}L${x - 42} ${y + 12}H${x - 4}L${x - 14} ${y + 62}L${x + 42} ${y - 14}H${x + 4}Z" fill="${INK}"/>`;
  const row = (y, icon, a, b) => `<rect x="610" y="${y}" width="150" height="150" fill="#f3efe6"/>` + icon(685, y + 75) + B(a, 790, y + 66, { s: 50, a: "start" }) + T(b, 790, y + 124, { s: 44, a: "start" });
  return svg("Máy A7C II đặt trên bàn cạnh con mèo đang ngồi yên. Bên phải là ba điều xảy ra khi Silent Mode bật: màn trập bị khóa ở điện tử, tiếng báo bị khóa ở tắt, flash không dùng được.",
    frame(30, 30, w, h, room) + B("Silent Mode: bật", 300, 752, { s: 52, f: K.orange }) + row(50, (x, y) => lock(x, y), "Màn trập", "Khóa ở điện tử") + row(280, (x, y) => speaker(x, y) + slash(x, y, 46), "Tiếng báo", "Khóa ở tắt") + row(510, (x, y) => bolt(x, y) + slash(x, y, 46), "Flash", "Không dùng được"));
}
