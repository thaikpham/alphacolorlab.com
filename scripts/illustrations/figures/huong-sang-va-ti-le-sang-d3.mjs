// Đi xa gấp đôi thì ánh sáng tới người còn một phần tư.
import { svg, B, T, draw, M } from "../kit.mjs";
import * as L from "../studio.mjs";
const X = [330, 610, 1080], P = [1.25, 1.25 / 4, 1.25 / 16];
export default () => svg("Ba người đứng cách đèn 1, 2 và 4 mét: người thứ hai nhận một phần tư, người thứ ba nhận một phần mười sáu ánh sáng",
  `<path d="M96 236L1200 40V600L96 316Z" fill="${L.LIT}" opacity="0.55"/><rect y="600" width="1200" height="8" fill="#cfd2d8"/>` + draw([...L.reflector(34), ...L.stand(330, -6)], { x: 80, y: 276, s: 1, yaw: 62, pitch: 3 })
  + X.map((x, i) => L.relit(M.person({ style: ["pony", "bob", "short"][i], look: -16 }), [{ az: -62, el: 12, size: 4, power: P[i] * 1.3 }], { x, y: 588, s: 1.9, yaw: -24, pitch: 3, ambient: 0.05 + P[i] * 0.1, gamma: 0.55 })).join("")
  + X.map((x, i) => B(["1 m", "2 m", "4 m"][i], x, 682) + T(["Đủ sáng", "Còn 1/4", "Còn 1/16"][i], x, 744)).join(""));
