// Trời đẹp thì đặt chân trời ở đường ngang dưới, đất đẹp thì đặt ở đường ngang trên.
import { svg, T, B, K, M, draw, move, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 9, contrast: 0.45 }, lo = (2 * h) / 3, hi = h / 3;
  const line = (y, on) => `<rect y="${y - (on ? 5 : 2)}" width="${w}" height="${on ? 10 : 4}" fill="${on ? K.orange : "#ffffff"}"/>`;
  const hill = (s, y) => draw([...move(M.peak(260, 150, "#8d9aa0", 4, false), -190, 0, 0), ...move(M.peak(300, 200, "#7f8e95", 9, false), 170, 0, -60)], { x: 275, y, s, pitch: 4, contrast: 0.3 });
  const dusk = `<rect width="${w}" height="${h}" fill="#f2c38b"/><rect width="${w}" height="120" fill="#e79a6c"/><rect y="120" width="${w}" height="90" fill="#edae7a"/><circle cx="352" cy="286" r="56" fill="#fff1cf"/>` + draw(P.cloud(1.5, "#f8dcc0"), { ...q, x: 160, y: 118 }) + draw(P.cloud(1.05, "#f8dcc0"), { ...q, x: 412, y: 168 }) + draw(P.cloud(0.7, "#f8dcc0"), { ...q, x: 270, y: 226 }) + hill(0.42, lo + 2) + `<rect y="${lo}" width="${w}" height="${h}" fill="#5f8a8f"/>` + draw(P.boat("#5b4a55"), { ...q, x: 170, y: 424, s: 0.9 });
  const field = `<rect width="${w}" height="${h}" fill="${C.air}"/>` + draw(P.cloud(0.8), { ...q, x: 130, y: 66 }) + hill(0.55, hi + 34) + `<g transform="translate(0 0)">${draw(P.terraces(8, 760), { x: 275, y: 508, s: 0.92, pitch: 24, contrast: 0.45 })}</g>` + draw([...M.person(), ...P.nonla()], { ...q, x: 392, y: 420, s: 0.62, yaw: -20 });
  return svg("Hai cách đặt chân trời theo lưới 1/3: hoàng hôn trên biển có chân trời ở đường ngang dưới, trời chiếm hai phần ba; ruộng bậc thang có chân trời ở đường ngang trên, đất chiếm hai phần ba.",
    frame(xs[0], 40, w, h, dusk + line(hi) + line(lo, 1)) + frame(xs[1], 40, w, h, field + line(lo) + line(hi, 1)) +
    B("Trời đẹp", xs[0] + w / 2, 632) + T("Chân trời ở đường dưới", xs[0] + w / 2, 700) + B("Đất đẹp", xs[1] + w / 2, 632) + T("Chân trời ở đường trên", xs[1] + w / 2, 700));
}
