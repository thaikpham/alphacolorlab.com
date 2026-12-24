// Ba loại đèn cạnh nhau: đèn studio, flash rời và đèn LED.
import { svg, B, T, draw } from "../kit.mjs";
import * as L from "../studio.mjs";
export default () => svg("Ba loại đèn cạnh nhau: đèn strobe studio trên chân lớn, flash rời nhỏ gọn và tấm đèn LED sáng liên tục",
  draw([...L.scale(L.reflector(40), 1.5), ...L.stand(330, -40)], { x: 215, y: 210, s: 1.15, yaw: 40, pitch: 10 })
  + draw(L.speedlight(), { x: 600, y: 420, s: 2.7, yaw: 32, pitch: 10 })
  + draw([...L.scale(L.ledPanel(150, 110), 1.25), ...L.stand(330, -20)], { x: 985, y: 210, s: 1.15, yaw: -28, pitch: 10 })
  + B("Strobe", 205, 700) + T("Chớp, mạnh nhất", 205, 760) + B("Flash rời", 600, 700) + T("Chớp, gọn nhẹ", 600, 760) + B("Đèn LED", 985, 700) + T("Sáng liên tục", 985, 760));
