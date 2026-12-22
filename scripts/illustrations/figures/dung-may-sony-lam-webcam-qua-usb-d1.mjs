// Bàn làm việc: máy ảnh trên chân nhỏ, cáp cam nối sang máy tính đang mở ứng dụng họp.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  return svg("Bàn làm việc nhìn từ phía trước: máy ảnh Sony trên chân nhỏ bên trái, cáp USB màu cam nối sang máy tính bên phải. Màn hình máy tính là ứng dụng họp có hình cô gái và ba người khác.",
    frame(30, 30, 1140, 560, S.desk(1140, 560) + `<path d="M290 300C470 300 380 516 540 512S620 486 690 482" fill="none" stroke="${K.orange}" stroke-width="13"/>` + S.tripodCam(250, 470, 1.9) + S.lap(800, 470, 2.5, S.meeting())) +
    B("Máy ảnh", 280, 676) + B("Cáp USB", 590, 676, { f: K.orange }) + B("Ứng dụng họp", 940, 676) + T("Hình và tiếng đi qua một sợi cáp", 600, 748, { s: 46, f: INK }));
}
