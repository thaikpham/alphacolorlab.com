// Đường ven biển có xe tay ga: ba khung lồng nhau cho bốn mức SteadyShot của A7C II.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 1140, h = 600, box = (k, c, sw) => { const a = w * k, b = h * k; return `<rect x="${(w - a) / 2}" y="${(h - b) / 2}" width="${a}" height="${b}" fill="none" stroke="${c}" stroke-width="${sw}"/>`; };
  const tag = (t, x, y, wd, f, c = "#ffffff") => `<rect x="${x}" y="${y}" width="${wd}" height="62" fill="${f}"/>` + T(t, x + wd / 2, y + 46, { s: 44, w: 700, f: c });
  const a = 0.8, d = 0.56;
  return svg("Đường ven biển có người đi xe tay ga. Khung lớn nhất là Off và Standard, khung giữa là Active, khung cam nhỏ nhất là Dynamic active.",
    frame(30, 30, w, h, S.coast() + box(a, "#ffffff", 8) + box(d, K.orange, 11) + tag("Off, Standard", 0, 0, 318, K.dark) + tag("Active", (w * (1 - a)) / 2, (h * (1 - a)) / 2, 176, "#ffffff", INK) + tag("Dynamic active", (w * (1 - d)) / 2, (h * (1 - d)) / 2, 350, K.orange)) +
    B("Dynamic active cho góc quay hẹp nhất", 600, 698, { s: 52, f: K.orange }) + T("Khung vẽ minh họa, không theo tỉ lệ thật", 600, 760, { s: 44 }));
}
