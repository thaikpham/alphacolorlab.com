// Phố đêm: xe tay ga chạy sang phải, vệt đèn nằm phía sau, người và xe rõ ở vị trí cuối.
import { svg, T, B, K, frame, draw, arrow } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 1140, h = 560, vet = (x0, x1, y, c, sw, o) => `<path d="M${x0} ${y}H${x1}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" opacity="${o}"/>`;
  const xe = draw(S.rider("#d9d2c3"), { x: 800, y: 474, s: 1.75, yaw: -12, pitch: 8, contrast: 0.5 });
  return svg("Phố đêm, người đi xe tay ga chạy sang phải và rõ nét ở bên phải khung. Vệt đèn đỏ và vàng kéo dài phía sau xe, đúng chiều đã chạy.",
    frame(30, 30, w, h, S.nightStreet() + vet(90, 690, 352, "#e2483d", 16, 0.95) + vet(160, 690, 372, "#ff9a6b", 7, 0.9) + vet(60, 640, 300, "#f6cf6a", 8, 0.6) + vet(210, 640, 262, "#f6cf6a", 5, 0.45) + vet(130, 700, 420, "#e2483d", 5, 0.5) + xe) +
    B("Vệt nằm phía sau", 360, 676) + B("Chủ thể rõ", 850, 676, { f: K.orange }) + arrow([[420, 744], [780, 744]], K.orange, 26) + T("Hướng chạy", 400, 758, { s: 46, a: "end" }));
}
