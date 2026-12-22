// Khép khẩu hai stop thì ảnh chỉ còn một phần tư ánh sáng; bù hai stop ở tốc hoặc ISO thì sáng như cũ.
import { svg, T, B, K, INK, landDef, whoDef, frame, arrow } from "../kit.mjs";

export default function () {
  const w = 350, h = 440, xs = [30, 425, 820];
  const shot = `<g transform="translate(-58 0) scale(0.863)"><use href="#land"/><use href="#who"/></g>`;
  // Bộ lọc SVG tính trên thang tuyến tính: 0,25 đúng bằng hai stop
  const dark = `<filter id="q" x="0" y="0" width="100%" height="100%"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope="0.25"/>`).join("")}</feComponentTransfer></filter>`;
  const col = (i, body, a, b, f) => frame(xs[i], 50, w, h, body) + B(a, xs[i] + w / 2, 640, { s: 50, ...(f && { f }) }) + T(b, xs[i] + w / 2, 706);
  return svg("Ba tấm ảnh cùng cảnh: ban đầu đủ sáng, khép khẩu hai stop thì tối chỉ còn một phần tư ánh sáng, bù hai stop bằng tốc hoặc ISO thì sáng như cũ.",
    col(0, shot, "Đủ sáng", "Ban đầu") + col(1, `<g filter="url(#q)">${shot}</g>`, "Khép 2 stop", "Còn 1/4 ánh sáng") + col(2, shot, "Bù 2 stop", "Ở tốc hoặc ISO", K.orange) +
    arrow([[170, 548], [1030, 548]], INK), { defs: landDef() + whoDef() + dark });
}
