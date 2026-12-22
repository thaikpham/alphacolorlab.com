// Bốn bước: nhấn phím đã gán để bật, bấm chụp, màn hình vẫn sáng, nhấn lại phím đó để tắt.
import { svg, B, K, INK, draw, move, frame } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 270, xs = [35, 615], ys = [28, 412], night = `<rect width="${w}" height="${h}" fill="#4d5f8c"/><rect y="206" width="${w}" height="70" fill="#5d7359"/>`;
  const scr = (f) => `<rect width="300" height="202" fill="#0d0e12"/><g transform="scale(0.546 0.46)"><g${f ? ` filter="url(#${f})"` : ""}><use href="#trai"/></g></g>`;
  const back = (f, press) => night + `<use href="#may"/>` + S.zvScreen(275, 264, 2.7, scr(f)) + (press ? draw(move(P.finger(46), 47, 66, -7), { x: 275, y: 264, s: 2.7, pitch: 8, contrast: 0.6 }) : "");
  const front = night + draw([...P.zve10(), ...move(P.finger(46), P.ZV_SHUTTER[0], P.ZV_SHUTTER[1] - 3, P.ZV_SHUTTER[2])], { x: 275, y: 262, s: 2.6, yaw: 206, pitch: 10, contrast: 0.6 });
  const cell = (i, body, t, c = INK) => frame(xs[i % 2], ys[i >> 1], w, h, body) + B(t, xs[i % 2] + w / 2, ys[i >> 1] + h + 60, { s: 48, f: c });
  return svg("Bốn bước dùng Bright Monitoring trên ZV-E10: ngón tay nhấn phím đã gán và màn hình sáng lên, bấm nút chụp, màn hình vẫn sáng sau khi chụp, nhấn lại phím đó thì màn hình tối về mức thường.",
    cell(0, back("", 1), "1. Nhấn phím: bật") + cell(1, front, "2. Bấm chụp") + cell(2, back("", 0), "3. Màn hình vẫn sáng") + cell(3, back("toi", 1), "4. Nhấn lại: tắt", K.orange), { defs: `<g id="may">${draw(P.zve10(), { x: 275, y: 264, s: 2.7, pitch: 8, contrast: 0.6 })}</g><g id="trai">${S.camp()}</g>` + P.tint("toi", 0.17, 0.18, 0.24) });
}
