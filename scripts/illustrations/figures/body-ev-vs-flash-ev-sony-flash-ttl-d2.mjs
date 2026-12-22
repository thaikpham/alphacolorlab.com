// Tiệc vườn lúc chạng vạng, giảm bù sáng: Ambient&flash tối cả hai, Ambient only chỉ tối nền.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805];
  const col = (i, n, g, a, b, c = INK) => frame(xs[i], 40, w, h, `<g${n ? ' filter="url(#toi)"' : ""}><use href="#nen"/></g><g${g ? ' filter="url(#toi)"' : ""}><use href="#nguoi"/></g>`) + B(a, xs[i] + w / 2, 628, { s: 52, f: c }) + T(b, xs[i] + w / 2, 694, { s: 44 });
  return svg("Ba tấm một chàng trai cầm ly trong tiệc vườn lúc chạng vạng. Tấm đầu chưa bù. Với Ambient&flash, giảm bù sáng làm cả nền và người tối đi. Với Ambient only, chỉ nền tối đi, người giữ nguyên.",
    col(0, 0, 0, "Chưa bù", "Nền và người") + col(1, 1, 1, "Ambient&flash", "Cả hai tối đi") + col(2, 1, 0, "Ambient only", "Chỉ nền tối đi", K.orange), { defs: `<g id="nen">${S.gardenParty()}</g><g id="nguoi">${S.portrait(185, 620, 2.15, { shirt: P.C.cream, style: "short", hair: "#4a3527", pose: "stand" })}</g>${P.tint("toi", 0.48, 0.48, 0.52)}` });
}
