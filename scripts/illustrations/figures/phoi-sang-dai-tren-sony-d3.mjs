// BULB: ngón tay còn giữ nút chụp thì màn trập mở, nhấc tay thì đóng.
import { svg, T, B, K, frame, draw, move, tubeZ } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], mx = -18.6, my = 31;
  const v = { x: 262, y: 440, s: 3.5, yaw: 198, pitch: 9, contrast: 0.55 };
  const ong = (mo) => mo ? [tubeZ("#fff0bf", mx, my, [[-52.6, 19], [-53, 19]], 12)] : [tubeZ(K.key, mx, my, [[-52.6, 19], [-53, 19]], 6), tubeZ(K.dark, mx, my, [[-53.2, 3], [-53.6, 3]], 6)];
  const tay = (dy) => move(P.finger(52), P.ZV_SHUTTER[0], P.ZV_SHUTTER[1] - 3 + dy, P.ZV_SHUTTER[2]);
  const nen = `<rect width="${w}" height="${h}" fill="#33436e"/>${S.stars(w, 360, 34, 5)}<rect y="410" width="${w}" height="100" fill="#5b4a40"/><rect y="410" width="${w}" height="10" fill="#75604f"/>`;
  return svg("Hai máy ZV-E10 dưới trời sao. Bên trái ngón tay giữ nút chụp, ống kính sáng vì màn trập đang mở. Bên phải ngón tay đã nhấc lên, ống kính tối vì màn trập đã đóng.",
    frame(xs[0], 40, w, h, nen + draw([...P.zve10(), ...ong(true), ...tay(0)], v)) + frame(xs[1], 40, w, h, nen + draw([...P.zve10(), ...ong(false), ...tay(20)], v)) +
    B("Giữ nút", xs[0] + w / 2, 632, { f: K.orange }) + T("Màn trập mở", xs[0] + w / 2, 700) + B("Thả nút", xs[1] + w / 2, 632) + T("Màn trập đóng", xs[1] + w / 2, 700));
}
