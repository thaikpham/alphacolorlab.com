// Vị trí ba đèn quanh người mẫu trong phòng chụp.
import { svg, B, T, draw, M } from "../kit.mjs";
import * as L from "../studio.mjs";
const den = [[L.softbox(130, 130), 215, 225, 150, 14], [L.octabox(70), -265, 150, 130, 2], [L.reflector(36), -170, 215, -190, 14]], v = { x: 610, y: 470, s: 1.32, yaw: 0, pitch: 30 };
export default () => svg("Phòng chụp ba đèn nhìn từ phía máy ảnh: key chéo trước bên phải và cao, fill trước bên trái và thấp hơn, kicker phía sau bên trái rọi về người mẫu",
  draw(den.map(([, x, , z]) => L.spill(x, z, 46)), { ...v, contrast: 0 }) + draw([...M.person({ style: "pony" }), ...den.flatMap(([p, x, h, z, tilt]) => L.place(p, x, h, z, { tilt }))], v)
  + draw(M.camera("a7"), { x: 610, y: 745, s: 0.95, yaw: 0, pitch: 16 })
  + B("Key", 1070, 150) + T("Trước, cao", 1070, 206) + B("Fill", 110, 640) + T("Yếu hơn", 110, 696) + B("Kicker", 160, 90) + T("Phía sau", 160, 146));
