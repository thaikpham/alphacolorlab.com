// Ba nấc xoay 1/3 stop từ 1/60 đến 1/125 cộng lại thành một stop: lượng sáng (chiều cao bậc) còn một nửa.
import { svg, T, B, K, INK, M, draw, move, rot, scale, box, arrow } from "../kit.mjs";

export default function () {
  const hs = [150, 119, 94, 75], w = 120, x0 = -240, k = 1.9;
  const steps = hs.map((h, i) => box(i === 0 || i === 3 ? K.orange : K.sage, [x0 + i * w, x0 + (i + 1) * w - 4], [0, h], [-50, 50]));
  const girl = (i, o, yaw) => move(rot(scale(M.person(o), 0.72), "y", yaw), x0 + (i + 0.5) * w - 2, hs[i] + 9, 0);
  const X = (i) => 600 + (x0 + (i + 0.5) * w - 2) * k;
  return svg("Bốn bậc thang thấp dần ứng với tốc độ 1/60, 1/80, 1/100 và 1/125: ba nấc xoay là một stop, lượng sáng ở bậc cuối còn một nửa bậc đầu.",
    draw([...steps, ...girl(0, { style: "pony", shirt: "#3f7f86" }, 18)], { x: 600, y: 628, s: k, pitch: 14, contrast: 0.5 }) +
    ["1/60", "1/80", "1/100", "1/125"].map((t, i) => (i === 0 || i === 3 ? B(t, X(i), 742, { s: 62 }) : T(t, X(i), 742, { s: 52 }))).join("") +
    B("3 nấc xoay = 1 stop", 800, 118, { s: 56 }) + T("Ánh sáng còn một nửa", 800, 182, { s: 46 }) + arrow([[520, 236], [1080, 236]], INK));
}
