// Giữ phím Tracking On thì khung nét bám theo chó, nhả phím thì về cài đặt cũ.
import { svg, T, B, K, INK, frame, draw, move, rot, tubeZ } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P, v = { x: 170, y: 430, s: 3.2, yaw: 0, pitch: 12, contrast: 0.55 };
  const goc = `<path d="M60 96V60H110M260 60H310V96M310 190V226H260M110 226H60V190" fill="none" stroke="#ffffff" stroke-width="8"/>`;
  const phim = (on) => `<rect y="290" width="${w}" height="220" fill="${K.body}"/><rect y="290" width="${w}" height="8" fill="${K.key}"/>` + draw([tubeZ(K.dark, 0, 0, [[0, 17], [3, 16]], 12), tubeZ(on ? K.orange : K.metal, 0, 0, [[3, 12], [on ? 5 : 9, 11]], 12)], { ...v, y: 402 }) + (on ? draw(move(rot(rot(P.finger(46), "x", 22), "z", -104), 3, 0, 10), { ...v, y: 402 }) : "");
  const scr = (x, af) => `<svg width="${w}" height="290" viewBox="55 0 370 270" preserveAspectRatio="xMidYMid slice"><use href="#co"/><use href="#cho" x="${x}" y="226"/>${af}</svg>`;
  const col = (i, top, on, a, b, c = INK) => frame(xs[i], 40, w, h, top + phim(on)) + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694);
  const rong = `<path d="M110 80V50H150M330 50H370V80M370 200V230H330M150 230H110V200" fill="none" stroke="#ffffff" stroke-width="7"/>`;
  return svg("Ba lúc chú chó chạy qua khung. Chưa giữ phím, máy dùng vùng nét rộng. Ngón tay giữ phím màu cam, khung nét cam bám đúng chú chó. Nhả phím, máy về vùng nét rộng như cũ.",
    col(0, scr(150, rong), false, "Chưa giữ", "Cài đặt cũ") + col(1, scr(240, P.af(180, 120, 128, 112, K.orange)), true, "Đang giữ", "AF-C, Tracking", K.orange) + col(2, scr(312, rong), false, "Nhả phím", "Cài đặt cũ"), { defs: `<g id="co">${S.field()}</g><g id="cho">${draw(P.dog({ run: true }), { x: 0, y: 0, s: 1.25, yaw: 68, pitch: 8, contrast: 0.5 })}</g>` });
}
