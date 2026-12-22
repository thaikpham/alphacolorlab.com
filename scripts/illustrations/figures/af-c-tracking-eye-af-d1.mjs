// Tracking trên phố đông: đặt khung lên cô áo cam, giữ nửa cò khung chạy theo, bám nhầm sang người khác thì đặt lại.
import { svg, T, B, K, M, draw, move, rot, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P, v = { x: 185, y: 392, s: 1, pitch: 14, contrast: 0.5 };
  const town = `<g id="town"><rect width="${w}" height="${h}" fill="${C.air}"/>${draw([box(C.path, [-420, 420], [-14, -3], [-150, 620]), ...move(P.house(150, 178, C.cream, C.brick), -128, 0, -200), ...move(P.house(130, 214, C.rose, "#5f5a66"), 18, 0, -206), ...move(P.house(150, 160, "#c3cfb4", C.brick), 166, 0, -200), ...move(P.tree(120), 98, 0, -112)], v)}</g>`;
  const who = (id, o, yaw, s = 1.28) => `<g id="${id}">${draw(rot(M.person(o), "y", yaw), { x: 0, y: 0, s, pitch: 10, contrast: 0.5 })}</g>`;
  const defs = town + who("co", { style: "bob" }, 16) + who("di", { pose: "run", style: "bob", look: -10 }, 56) + who("anh", { style: "short", shirt: C.teal, pants: "#5d5a52" }, -18) + who("chi", { style: "pony", shirt: C.mustard, pants: "#6d5560" }, 22, 1.12);
  const at = (id, x, y) => `<use href="#${id}" x="${x}" y="${y}"/>`;
  const col = (i, body, a, b) => frame(xs[i], 40, w, h, `<use href="#town"/>${body}`) + B(a, xs[i] + w / 2, 628, { s: 54 }) + T(b, xs[i] + w / 2, 694);
  return svg("Ba bước Tracking trên phố đông người: đặt khung lên cô áo cam, giữ nửa cò thì khung chạy theo cô, khung nhảy nhầm sang anh áo xanh thì đặt lại lên cô áo cam.",
    col(0, at("chi", 312, 404) + at("anh", 70, 424) + at("co", 196, 460) + P.af(126, 184, 140, 132), "Đặt khung", "Lên đúng người") +
    col(1, at("chi", 46, 404) + at("anh", 138, 412) + at("di", 262, 466) + P.af(214, 192, 144, 136), "Giữ nửa cò", "Khung chạy theo") +
    col(2, at("chi", 322, 402) + at("co", 116, 460) + at("anh", 254, 440) + P.af(190, 180, 128, 140, "#ffffff", 8) + P.af(46, 184, 140, 132) + `<path d="M246 164C230 116 150 112 124 164" fill="none" stroke="${K.orange}" stroke-width="8"/><path d="M118 134L122 168L154 156" fill="none" stroke="${K.orange}" stroke-width="8"/>`, "Bám sai", "Nhả ra, đặt lại"), { defs });
}
