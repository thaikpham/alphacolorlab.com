// Thư mục lớn mang tên đầy đủ, bên trong là năm tấm hình cho năm phần của tên.
import { svg, T, B, K, INK, M, draw, move, rot, box, loft, ring, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 206, h = 290, { C } = P, q = { pitch: 9, contrast: 0.5 }, xs = [0, 1, 2, 3, 4].map((i) => 57 + i * 220), sky = (c = C.air) => `<rect width="${w}" height="${h}" fill="${c}"/>`;
  const day = sky("#f3dfc4") + draw([box("#ffffff", [-66, 66], [0, 126], [-5, 5]), box(C.brick, [-66, 66], [126, 164], [-6, 6]), ...[-34, 34].map((x) => box(K.ink, [x - 5, x + 5], [152, 178], [-8, 8]))], { ...q, x: 103, y: 238, s: 1.12, pitch: 6 }) + `<text x="103" y="208" font-size="106" font-weight="700" text-anchor="middle" fill="${INK}">8</text>`;
  const dalat = sky() + draw([...move(M.peak(150, 150, "#9fb0ae", 4, false), 30, 0, -120), P.lawn("#a9cb87", 300, -90, 400), ...move(M.pine(150), -56, 0, -20), ...move(M.pine(190), 58, 0, -40), ...move(M.pine(120), 6, 0, 30)], { ...q, x: 103, y: 216, s: 0.95 });
  const trip = sky("#f6cf9a") + `<circle cx="103" cy="150" r="54" fill="#fff3d2"/>` + `<rect y="196" width="${w}" height="100" fill="${C.path}"/>` + draw(P.suitcase(), { ...q, x: 103, y: 262, s: 1.35, yaw: -20 });
  const card = sky("#cfdcd6") + draw(M.sdCard(), { ...q, x: 103, y: 146, s: 2.9, yaw: -16, pitch: 6 });
  // Cô dâu áo dài đỏ, chú rể vest sẫm
  const dai = [...M.person({ shirt: "#b8362b", pants: K.white, style: "pony" }), loft("#b8362b", [ring(24, 25, 8, { rz: 19 }), ring(66, 26, 8, { rz: 20 })])];
  const wed = sky("#f1d9d4") + draw([...[-1, 1].flatMap((d) => [limb2(d * 88)]), ...[[-70, 196], [-36, 214], [0, 220], [36, 214], [70, 196], [-88, 160], [88, 160]].map(([x, y], i) => P.blob(i % 2 ? K.white : C.rose, 20, x, y, -40)), ...move(rot(dai, "y", 12), -35, 0, 0), ...move(rot(M.person({ shirt: "#39404f", pants: "#39404f", shoes: K.ink, style: "short" }), "y", -12), 36, 0, -6)], { ...q, x: 103, y: 272, s: 1.02 });
  function limb2(x) { return box(K.wood, [x - 3, x + 3], [0, 170], [-43, -37]); }
  const parts = [[day, "Ngày"], [dalat, "Nơi chụp"], [trip, "Ngày mấy"], [card, "Số thẻ"], [wed, "Buổi chụp"]];
  return svg("Một thư mục lớn mang tên 20261108 - DaLat - Day 1 - Card 1 - Wedding. Bên trong có năm tấm hình theo thứ tự: tờ lịch ngày 8, đồi thông Đà Lạt, va li chuyến đi, thẻ nhớ và cặp cô dâu chú rể.",
    `<path d="M20 70V44H390L428 92H1180V770H20Z" fill="#c9972f"/><path d="M20 128H1180V770H20Z" fill="${C.mustard}"/><rect x="57" y="164" width="1086" height="104" fill="#ffffff"/>` + T("20261108 - DaLat - Day 1 - Card 1 - Wedding", 600, 232, { s: 46, w: 700, f: INK }) +
    parts.map(([p, t], i) => frame(xs[i], 316, w, h, p) + T(t, xs[i] + w / 2, 676, { s: 44, w: 700, f: INK })).join(""));
}
