// Chế độ A: số f nhỏ làm nền mờ, số f lớn giữ rõ cả khung.
import { svg, T, B, INK, landDef, whoDef, blurDef, frame } from "../kit.mjs";

export default function () {
  const iris = (x, y, r) => `<circle cx="${x}" cy="${y}" r="54" fill="${INK}"/><polygon points="${Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(" ")}" fill="#ffffff"/>`;
  const side = (x, blur, r, f, what) => `${frame(x, 54, 540, 510, `<use href="#land"${blur ? ' filter="url(#b)"' : ""}/><use href="#who"/>`)}${iris(x + 54, 674, r)}${B(f, x + 136, 666, { s: 60, a: "start" })}${T(what, x + 136, 722, { a: "start" })}`;
  return svg("Cùng một cảnh ở chế độ A: số f nhỏ (F3.5) làm nền mờ, số f lớn (F11) giữ rõ cả khung.",
    side(40, true, 44, "F3.5", "Nền mờ") + side(620, false, 13, "F11", "Rõ cả khung"), { defs: landDef() + whoDef() + blurDef("b", 13) });
}
