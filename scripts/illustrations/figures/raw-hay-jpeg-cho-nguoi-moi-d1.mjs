// JPEG: máy xử lý rồi ghi ảnh hoàn chỉnh. RAW: ghi dữ liệu thô, chỉnh sau bằng phần mềm trên máy tính.
import { svg, T, B, K, M, draw, arrow, picDef, pic, onPlane } from "../kit.mjs";

export default function () {
  const lv = { x: 1000, y: 612, s: 1.5, yaw: 0, pitch: 12, contrast: 0.5 };
  return svg("Từ cảm biến có hai đường: xử lý trong máy rồi ghi JPEG hoàn chỉnh, hoặc ghi dữ liệu thô thành RAW nhạt màu rồi chỉnh bằng phần mềm trên máy tính.", `
${draw(M.camera("a7", { lens: false }), { x: 178, y: 470, s: 2.35, yaw: 180 + 16, pitch: 12, contrast: 0.62 })}
${B("Cảm biến", 178, 560, { s: 50 })}
${arrow([[340, 330], [380, 330], [380, 178], [408, 178]], K.orange)}
${T("Xử lý trong máy", 610, 194, { s: 46, w: 700, f: K.orange })}
${arrow([[812, 178], [856, 178]], K.orange)}
${pic(874, 50, 288)}${B("JPEG", 1018, 302, { s: 50 })}
${arrow([[340, 420], [380, 420], [380, 542], [440, 542]], K.denim)}
${pic(466, 446, 288, "raw")}${B("RAW", 610, 698, { s: 50 })}${T("Ghi dữ liệu thô", 610, 756, { s: 44 })}
${arrow([[780, 542], [828, 542]], K.denim)}
${draw(M.laptop(), lv)}${onPlane(M.LAPTOP, 420, 270, `<rect width="420" height="270" fill="#24262b"/>${pic(15, 25, 330)}${[40, 90, 140, 190].map((y, i) => `<rect x="362" y="${y}" width="44" height="9" fill="#6b6f79"/><rect x="${368 + [22, 8, 28, 14][i]}" y="${y - 8}" width="10" height="25" fill="#ffffff"/>`).join("")}`, lv)}
${B("Chỉnh RAW", 1000, 698, { s: 50 })}${T("bằng phần mềm", 1000, 756, { s: 44 })}`, { defs: picDef() });
}
