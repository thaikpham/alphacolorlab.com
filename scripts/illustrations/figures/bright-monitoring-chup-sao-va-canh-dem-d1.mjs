// Cùng cảnh cắm trại đêm trên màn hình: chưa bật thì tối om, bật Bright Monitoring thì thấy rõ người và lều.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const xs = [35, 615], w = 550, side = (i, f, a, b, c) => `<rect x="${xs[i]}" y="40" width="${w}" height="490" fill="${K.dark}"/>` + frame(xs[i] + 24, 64, 502, 402, `<g transform="translate(-4 0) scale(0.93)"><g${f ? ` filter="url(#${f})"` : ""}><use href="#trai"/></g></g>`) + `<circle cx="${xs[i] + w / 2}" cy="499" r="13" fill="${i ? K.orange : K.key}"/>` + B(a, xs[i] + w / 2, 632, { f: c }) + T(b, xs[i] + w / 2, 700);
  return svg("Hai màn hình cùng một cảnh cắm trại ban đêm. Chưa bật Bright Monitoring thì gần như tối đen. Bật lên thì thấy rõ cô gái, lều, rừng thông và núi.",
    side(0, "toi", "Chưa bật", "Khó thấy bố cục", INK) + side(1, "", "Đã bật", "Thấy rõ để canh khung", K.orange), { defs: `<g id="trai">${S.camp()}</g>` + P.tint("toi", 0.17, 0.18, 0.24) });
}
