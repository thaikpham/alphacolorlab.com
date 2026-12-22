// Phố đêm: chế độ Highlight đo theo biển neon, viền biển giữ được, nền phố tối hơn.
import { svg, T, B, K, frame } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 1140, h = 560, n = S.neon();
  return svg("Phố đêm với dãy nhà xanh tối, xe tay ga và cô gái đứng nhìn biển neon hình tô phở. Khung nét đứt màu cam bao quanh biển là vùng Highlight đo theo.",
    frame(30, 30, w, h, `<g filter="url(#dem)">${n.nen}</g>${n.bien}<g filter="url(#dem2)">${n.nguoi}</g><rect x="398" y="66" width="344" height="248" fill="none" stroke="${K.orange}" stroke-width="12" stroke-dasharray="34 20"/>`) +
    B("Highlight đo theo biển neon", 600, 676, { s: 54, f: K.orange }) + T("Viền biển còn rõ, nền phố tối hơn", 600, 744), { defs: P.tint("dem", 0.3, 0.36, 0.5) + P.tint("dem2", 0.5, 0.48, 0.58) });
}
