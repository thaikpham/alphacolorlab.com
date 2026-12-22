// Bốn tỷ lệ cùng chiều rộng treo trên tường phòng tranh: càng vuông thì khung càng cao.
import { svg, T, B, K, INK, M, draw, move, rot, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 1140, h = 630, { C } = P, pw = 236, xs = [36, 312, 588, 864], base = 318;
  const pic = `<g id="tranh"><g transform="translate(0 -20)">${P.sunset(pw, 290, 178, [160, 146, 30])}${draw(P.cloud(0.62, "#f8dcc0"), { x: 66, y: 66, pitch: 9, contrast: 0.4 })}${draw(P.boat("#5b4a55"), { x: 92, y: 214, s: 0.62, pitch: 9, contrast: 0.5 })}</g></g>`;
  const one = (x, r, t) => { const H = pw / r, y = base - H; return `<rect x="${x - 11}" y="${y - 11}" width="${pw + 22}" height="${H + 22}" fill="${K.wood}"/><svg x="${x}" y="${y}" width="${pw}" height="${H}" viewBox="0 ${(250 - H) / 2} ${pw} ${H}"><use href="#tranh"/></svg>` + T(t, x + pw / 2, base + 70, { s: 52, w: 700, f: INK }); };
  const back = (o, x, s, extra = []) => draw(rot([...M.person(o), ...extra], "y", 180), { x, y: 612, s, pitch: 9, contrast: 0.5 });
  return svg("Phòng tranh treo bốn khung cùng chiều rộng, cạnh dưới thẳng hàng: 16:9 thấp nhất, rồi 3:2, 4:3, và 1:1 cao nhất. Cô gái và con mèo đứng xem.",
    frame(30, 30, w, h, `<rect width="${w}" height="${h}" fill="${C.wall}"/><rect y="520" width="${w}" height="110" fill="#c9a988"/><rect y="508" width="${w}" height="14" fill="#ffffff"/>` + one(xs[0], 16 / 9, "16:9") + one(xs[1], 3 / 2, "3:2") + one(xs[2], 4 / 3, "4:3") + one(xs[3], 1, "1:1") + back({}, 610, 0.98) + draw(rot(P.cat({ c: "#d59a5b" }), "y", 180), { x: 760, y: 610, s: 0.86, pitch: 9, contrast: 0.5 }) + draw(P.pot(96), { x: 70, y: 606, s: 1.1, pitch: 9, contrast: 0.5 }) + draw(P.bench(150), { x: 1010, y: 600, s: 1, pitch: 12, contrast: 0.5 })) + B("Cùng chiều rộng, càng vuông càng cao", 600, 744, { s: 52 }), { defs: pic });
}
