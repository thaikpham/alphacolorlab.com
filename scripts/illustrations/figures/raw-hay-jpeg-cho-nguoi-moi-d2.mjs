// JPEG Quality: Extra fine, Fine, Standard. Cùng một ảnh, chồng khối thấp dần. Không ghi số vì dung lượng tùy cảnh.
import { svg, B, K, draw, box, arrow, picDef, pic, onPlane, M, move } from "../kit.mjs";

export default function () {
  const cols = [[210, 6, "Extra fine", K.orange], [600, 4, "Fine", "#e0a03a"], [990, 2, "Standard", "#5f9455"]];
  const col = ([x, k, name, c]) => {
    const v = { x, y: 650, s: 1.7, yaw: -24, pitch: 20, contrast: 0.5 }, h = k * 26;
    const blocks = Array.from({ length: k }, (_, i) => box(c, [-62, 62], [i * 26, i * 26 + 23.5], [-40, 40]));
    return draw([...blocks, ...move(M.print(120, 80), 0, h, 0)], v) + onPlane({ o: [-57, h + 77, 2.1], w: 114, h: 74 }, 540, 351, '<g transform="translate(0 -4)">' + pic(0, 0, 540) + "</g>", v) + B(name, x, 756);
  };
  return svg("Ba mức JPEG Quality trên cùng một ảnh: Extra fine nặng nhất, Fine nhẹ hơn, Standard nhẹ nhất. Chồng khối chỉ minh họa thứ tự.",
    cols.map(col).join("") + B("Dung lượng giảm dần", 850, 92, { s: 50, f: K.orange }) + arrow([[560, 130], [1110, 290]], K.orange, 26), { defs: picDef() });
}
