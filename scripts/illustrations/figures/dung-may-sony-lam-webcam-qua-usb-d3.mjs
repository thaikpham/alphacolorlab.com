// Cùng máy A7C II: cổng USB 2.0 chỉ ra HD (720p), cổng USB 3.2 cho 4K hoặc HD (1080p).
import { svg, T, B, K, frame, draw, box, blurDef } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 460, xs = [35, 615];
  const plug = (c) => draw([box(K.metal, [-30, 30], [0, 20], [-10, 42]), box("#ffffff", [-22, 22], [6, 12], [42, 43]), box(K.body, [-38, 38], [-7, 27], [-78, -10]), box(c, [-38.4, 38.4], [3, 15], [-60, -30])], { x: 98, y: 420, s: 1.3, yaw: 32, pitch: 20, contrast: 0.5 });
  const one = (i, scr, c) => frame(xs[i], 40, w, h, S.desk(w, h, 312) + S.lap(290, 330, 2.35, scr) + plug(c));
  return svg("Hai máy tính cùng nhận hình từ A7C II. Bên trái cổng USB 2.0, hình cô gái hơi mềm ở HD (720p). Bên phải cổng USB 3.2, đầu cắm cam, hình nét ở 4K hoặc HD (1080p).",
    one(0, `<g filter="url(#mem)">${S.meeting(true)}</g>`, K.key) + one(1, S.meeting(true), K.orange) +
    B("USB 2.0", xs[0] + w / 2, 592) + T("Chỉ HD(720p)", xs[0] + w / 2, 660) + B("USB 3.2 (5 Gbps)", xs[1] + w / 2, 592, { f: K.orange }) + T("4K(2160p) hoặc HD(1080p)", xs[1] + w / 2, 660, { s: 44 }), { defs: blurDef("mem", 3) });
}
