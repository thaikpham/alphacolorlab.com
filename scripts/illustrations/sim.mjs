// Các lớp tranh cho phần Thử ngay trong ghi chú (app/components/PhotoSim.tsx): cảnh nền và nhân vật tách rời, nền trong suốt.
// Cùng khối low poly chibi với hình bài viết. Dựng cùng lệnh npm run illustrations, ra public/sim/<tên>.svg.
import { draw, landDef, M, K } from "./kit.mjs";

const layer = (vb, body) => { const [, , w, h] = vb; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" width="${w}" height="${h}" data-kit="colorlab-illustration"><style>.p path{stroke-width:1px;stroke-linejoin:round;vector-effect:non-scaling-stroke}</style>${body}</svg>\n`; };
const person = (o, v) => draw(M.person(o), { x: 200, y: 440, s: 2, pitch: 8, contrast: 0.5, ...v });

export default {
  canh: () => layer([-60, 0, 660, 440], landDef()),
  dung: () => layer([0, 0, 400, 480], person({ shirt: K.white }, { yaw: 12 })),
  chay: () => layer([0, 0, 400, 480], person({ pose: "run", style: "pony", look: -10 }, { yaw: 58 })),
};
