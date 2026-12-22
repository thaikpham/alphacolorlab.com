// Trong phòng: ở 16mm thấy cả phòng và sáng, zoom tới 50mm thì khẩu còn F5.6 nên ảnh tối hơn khoảng 1,4 stop.
import { svg, T, B, K, M, draw, move, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 10, contrast: 0.45 }, k = 50 / 16;
  const sofa = [box(C.teal, [-120, 120], [0, 44], [-34, 34]), box(C.teal, [-120, 120], [44, 104], [-34, -14]), box("#2f6b70", [-138, -116], [0, 68], [-34, 38]), box("#2f6b70", [116, 138], [0, 68], [-34, 38]), box(C.mustard, [-104, -62], [44, 84], [-14, -2])];
  const phong = `<g id="phong"><rect width="${w}" height="${h}" fill="#eadfce"/><rect x="46" y="66" width="150" height="170" fill="#8a6244"/><rect x="58" y="78" width="58" height="146" fill="#cfe3ea"/><rect x="126" y="78" width="58" height="146" fill="#cfe3ea"/><rect y="336" width="${w}" height="170" fill="#c9a988"/><rect y="328" width="${w}" height="10" fill="#ffffff"/><path d="M90 420H470L520 480H40Z" fill="#c98679"/><rect x="330" y="96" width="120" height="84" fill="#ffffff"/><rect x="340" y="106" width="100" height="64" fill="#8fb3a6"/><path d="M340 170L372 128L396 156L414 138L440 170Z" fill="#5f9455"/>${draw(sofa, { ...q, x: 290, y: 396, s: 1 })}${draw(M.person({ pose: "sit" }), { ...q, x: 300, y: 400, s: 0.86, yaw: -8 })}${draw(P.pot(110), { ...q, x: 482, y: 392, s: 1 })}${draw(P.cat({ c: "#d59a5b" }), { ...q, x: 130, y: 452, s: 0.72, yaw: 24 })}</g>`;
  const cx = 300, cy = 300, vw = w / k, vh = h / k;
  return svg("Cùng một căn phòng chụp ở hai đầu zoom. Ở 16mm thấy cả phòng có cô gái ngồi ghế và con mèo, ảnh sáng. Zoom tới 50mm thì cô gái đầy khung và ảnh tối hơn.",
    frame(xs[0], 40, w, h, `<use href="#phong"/><rect x="${cx - vw / 2}" y="${cy - vh / 2}" width="${vw}" height="${vh}" fill="none" stroke="${K.orange}" stroke-width="8"/>`) + frame(xs[1], 40, w, h, `<g filter="url(#toi)"><g transform="scale(${k}) translate(${-(cx - vw / 2)} ${-(cy - vh / 2)})"><use href="#phong"/></g></g>`) +
    B("16mm: F3.5", xs[0] + w / 2, 632) + T("Thấy cả phòng", xs[0] + w / 2, 700) + B("50mm: F5.6", xs[1] + w / 2, 632, { f: K.orange }) + T("Tối hơn khoảng 1,4 stop", xs[1] + w / 2, 700), { defs: phong + P.tint("toi", 0.64, 0.63, 0.62) });
}
