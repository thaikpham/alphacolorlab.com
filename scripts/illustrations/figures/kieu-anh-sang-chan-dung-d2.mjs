// Mặt quay chéo: broad rọi bên má gần máy, short rọi bên má xa máy.
import { svg, B, T } from "../kit.mjs";
import * as L from "../studio.mjs";
export default () => svg("Khuôn mặt quay chéo: broad rọi sáng bên má gần máy ảnh, short rọi sáng bên má xa máy ảnh và để má gần chìm trong bóng",
  [["Broad", -38, "Sáng má gần máy"], ["Short", 82, "Sáng má xa máy"]].map(([a, az, b], i) => { const x = 10 + i * 600; return L.portraitBox(x, 30, 390, 600, [{ az, el: 26, size: 26, power: 1.4 }], { s: 1.42, yaw: 34, bg: "#e4e6ea", ambient: 0.1 }) + L.topMap(x + 485, 300, 82, [{ az }], { yaw: 34 }) + B(a, x + 195, 704) + T(b, x + 195, 764); }).join(""));
