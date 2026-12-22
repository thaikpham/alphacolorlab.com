// Hai khung cùng một cảnh, vẽ đúng tỉ lệ điểm ảnh 1920×1080 và 1280×720.
import { svg, T, B, K } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const a = 660, b = 440, y1 = 440, at = (x, w) => `<svg x="${x}" y="${y1 - w * 0.5625}" width="${w}" height="${w * 0.5625}" viewBox="0 0 480 270"><use href="#cho"/></svg>`;
  return svg("Hai khung cùng cảnh chú chó chạy trên bãi cỏ, vẽ đúng tỉ lệ. Khung lớn viền cam là XAVC HS HD 1920×1080, khung nhỏ là XAVC S HD 1280×720.",
    at(35, a) + `<rect x="35" y="${y1 - a * 0.5625}" width="${a}" height="${a * 0.5625}" fill="none" stroke="${K.orange}" stroke-width="10"/>` + at(725, b) +
    B("XAVC HS HD", 365, 526, { f: K.orange }) + T("1920×1080, 10 bit", 365, 592) + T("16 hoặc 9 Mbps", 365, 650) + T("Nén H.265", 365, 708) + B("XAVC S HD", 945, 526) + T("1280×720, 8 bit", 945, 592) + T("6 Mbps", 945, 650) + T("Nén H.264", 945, 708), { defs: `<g id="cho">${S.dogRun()}</g>` });
}
