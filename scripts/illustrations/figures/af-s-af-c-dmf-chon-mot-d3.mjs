// DMF với bọ rùa trên hoa: bấm nửa cò máy lấy nét gần đúng, giữ nguyên, xoay vòng nét cho mắt bọ rùa thật rõ.
import { svg, T, B, K, INK, draw, move, rot, frame, blurDef, arrow } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 540, h = 380, xs = [40, 620];
  const bg = `<rect x="-40" y="-40" width="620" height="460" fill="#86ab6a"/>` + draw([P.blob(K.moss, 120, -210, 130, 0), P.blob("#a9cb87", 110, 190, 160, 0), P.blob(P.C.mustard, 46, 170, 60, 60), P.blob(P.C.leaf, 130, 20, 230, -90)], { x: 270, y: 330, s: 1, contrast: 0.4 });
  const defs = `<g id="bg" filter="url(#far)">${bg}</g><g id="hoa">${draw(P.flower(190), { x: 270, y: 236, s: 1.12, pitch: 38, contrast: 0.42 })}</g><g id="bo">${draw(rot(P.ladybug(), "y", 24), { x: 264, y: 196, s: 2.5, pitch: 30, contrast: 0.5 })}</g>` + blurDef("far", 14) + blurDef("near", 5);
  const f = { y: 700, s: 1.95, yaw: 180 + 32, pitch: 17, contrast: 0.62 };
  const cam = (x, ringC) => draw([...P.zve10({ focusRing: ringC }), ...move(P.finger(46), P.ZV_SHUTTER[0], P.ZV_SHUTTER[1] - 3, P.ZV_SHUTTER[2])], { ...f, x });
  return svg("Hai lúc của DMF. Bấm nửa cò: máy lấy nét vào cánh hoa, con bọ rùa còn mềm. Giữ nguyên nửa cò và xoay vòng nét trên ống kính: con bọ rùa rõ nét.",
    frame(xs[0], 36, w, h, `<use href="#bg"/><use href="#hoa"/><g filter="url(#near)"><use href="#bo"/></g>${P.af(166, 92, 208, 186, "#ffffff")}`) +
    frame(xs[1], 36, w, h, `<use href="#bg"/><use href="#hoa"/><use href="#bo"/>${P.af(166, 92, 208, 186)}`) +
    cam(156, K.dark) + cam(736, K.orange) +
    `<path d="M798 560A84 84 0 0 1 893 634" fill="none" stroke="${K.orange}" stroke-width="9"/><path d="M912 612L894 640L866 622" fill="none" stroke="${K.orange}" stroke-width="9"/>` +
    B("Bấm nửa cò", 302, 560, { s: 50, a: "start" }) + T("Máy lấy nét,", 302, 622, { a: "start" }) + T("còn hơi mềm", 302, 678, { a: "start" }) +
    B("Giữ, xoay", 922, 560, { s: 50, a: "start" }) + T("Tay chỉnh", 922, 622, { a: "start" }) + T("cho thật rõ", 922, 678, { a: "start" }), { defs });
}
