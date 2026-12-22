// Chế độ A: tốc độ nhấp nháy thì đổi số f, đứng yên thì chụp. Chỉ con số nhấp nháy chuyển động.
import { svg, T, B, K, arrow, cameraBack } from "../kit.mjs";

export default function () {
  const screen = (f, s, over) => `<rect width="300" height="200" fill="${over ? "#fffaf0" : K.sky}"/><path d="M0 132L70 52L128 112L190 38L300 140V200H0Z" fill="${over ? "#e3dfd8" : "#a39d95"}"/><path d="M190 38L215 90L300 140V200H150Z" fill="${over ? "#d6d1ca" : "#8c867f"}"/><path d="M0 128L120 112L300 134V200H0Z" fill="${over ? "#dde6d2" : "#8fb070"}"/>
<rect y="140" width="300" height="60" fill="#17181b"/>${T(f, 12, 187, { s: 48, w: 600, f: "#ffffff", a: "start" })}${T(s, 290, 187, { s: 48, w: 700, f: over ? "#ff9b5e" : "#ffffff", a: "end", cls: over ? "bl" : "" })}`;
  const v = (x) => ({ x, y: 510, s: 3.75, yaw: 14, pitch: 13, contrast: 0.62 });
  return svg("Quy trình ở chế độ A: tốc độ trên màn hình nhấp nháy thì đổi số f; tốc độ đứng yên thì chụp.", `
${cameraBack("a7", v(292), screen("F3.5", "1/4000", true))}
${cameraBack("a7", v(892), screen("F8", "1/1600", false))}
${T("Tốc độ nhấp nháy", 300, 660)}${B("Đổi số f", 300, 734, { s: 64, f: K.orange })}
${T("Tốc độ đứng yên", 900, 660)}${B("Chụp", 900, 734, { s: 64 })}
${arrow([[564, 712], [636, 712]])}`, { css: ".bl{animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}" });
}
