// Cùng bãi đá ven biển: kính ND càng đậm, phơi càng lâu, sóng càng mịn.
import { svg, T, B, K, INK, frame, blurDef } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 270, h = 470, L = [["Không ND", "1/60 s", 0, 0], ["ND8", "1/8 s", 0.34, 3], ["ND64", "1 giây", 0.62, 9], ["ND1000", "Khoảng 17 s", 0.9, 0]];
  const kinh = (o) => `<circle cx="212" cy="62" r="42" fill="#ffffff"/><circle cx="212" cy="62" r="34" fill="#1d1e22" opacity="${o}"/><circle cx="212" cy="62" r="38" fill="none" stroke="${K.dark}" stroke-width="9"/>`;
  const song = (i, sd) => i === 3 ? `<rect y="250" width="${w}" height="230" fill="#a9ccd4"/><rect y="300" width="${w}" height="180" fill="#c3dce1"/><rect y="372" width="${w}" height="110" fill="#d8e8eb"/>` : `<rect y="250" width="${w}" height="230" fill="#5f9fac"/><g${sd ? ` filter="url(#s${i})"` : ""}><use href="#song"/></g>`;
  return svg("Bốn tấm cùng bãi đá ven biển. Không gắn ND, 1/60 giây, sóng sắc cạnh. ND8, 1/8 giây, sóng mềm đi. ND64, 1 giây, sóng thành vệt. ND1000, khoảng 17 giây, mặt nước mịn như sương.",
    L.map(([a, b, o, sd], i) => { const x = 24 + i * 294; return frame(x, 40, w, h, S.seaSky() + song(i, sd) + `<use href="#da"/>` + (o ? kinh(o) : "")) + B(a, x + w / 2, 598, { s: 50, f: i === 3 ? K.orange : INK }) + T(b, x + w / 2, 662); }).join("") + T("Kính càng đậm, phơi càng lâu, nước càng mịn", 600, 752, { s: 46, f: INK }),
    { defs: `<g id="song">${S.waves()}</g><g id="da">${S.rocks()}</g>${blurDef("s1", 3)}${blurDef("s2", 9)}` });
}
