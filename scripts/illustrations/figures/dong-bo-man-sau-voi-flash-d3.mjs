// Ba bước: chọn Rear Sync trong Flash Mode, đo nền rồi bù flash, giữ máy đến khi flash nổ.
import { svg, T, B, K, INK, frame, draw } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805];
  const row = (y, t, on) => `<rect x="24" y="${y}" width="322" height="92" fill="${on ? K.orange : "#3a3d45"}"/><path d="M66 ${y + 16}L44 ${y + 52}H62L54 ${y + 78}L82 ${y + 38}H64Z" fill="#ffffff"/>` + T(t, 102, y + 62, { s: 44, w: 700, f: "#ffffff", a: "start" });
  const menu = `<rect width="${w}" height="${h}" fill="#24262b"/>` + T("Flash Mode", 185, 82, { s: 46, w: 700, f: "#ffffff" }) + row(124, "Fill-flash") + row(236, "Slow Sync.") + row(348, "Rear Sync", true);
  const thuoc = (y, t, v, c) => T(t, 28, y, { s: 42, w: 700, f: "#ffffff", a: "start" }) + `<path d="M158 ${y - 14}H342" stroke="#ffffff" stroke-width="6"/>${[158, 204, 250, 296, 342].map((x) => `<path d="M${x} ${y - 28}V${y}" stroke="#ffffff" stroke-width="5"/>`).join("")}<path d="M${v} ${y - 22}L${v + 17} ${y - 52}H${v - 17}Z" fill="${c}"/>`;
  const do2 = `<svg width="370" height="330"><use href="#san"/><use href="#nhay" x="190" y="312"/></svg><rect y="330" width="${w}" height="180" fill="#24262b"/>` + thuoc(400, "Nền", 227, "#ffffff") + thuoc(474, "Flash", 204, K.orange);
  const no = S.desk(w, h, 390) + draw(S.flashCam(), { x: 190, y: 428, s: 2.4, yaw: 202, pitch: 9, contrast: 0.55 }) + S.burst(292, 192, 74);
  const col = (i, body, a, b, c = INK) => frame(xs[i], 40, w, h, body) + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694);
  return svg("Ba bước trước khi chụp: chọn Rear Sync trong Flash Mode, đo nền rồi bù flash trên hai thang, giữ máy đến khi đèn flash trên máy ZV-E10 nổ.",
    col(0, menu, "1. Chọn", "Rear Sync", K.orange) + col(1, do2, "2. Đo nền", "Rồi bù flash") + col(2, no, "3. Giữ máy", "Đến khi flash nổ"), { defs: `<g id="san">${S.dance()}</g><g id="nhay">${S.sideRun(0.92)}</g>` });
}
