// Script chạy trước khi vẽ trang (app/layout.tsx): đặt html[data-model] theo "Máy của bạn" để [data-model-only] không chớp.
// Chưa chọn máy mà túi đồ đã có thân máy thì lấy theo túi đồ và lưu lại.
import { cameraModels, sonyBodies } from "../app/content.ts";

const ids = cameraModels.map((m) => m.id);
const bySlug = Object.fromEntries(sonyBodies.map((b) => [b.slug, b.id ?? b.like]));

export const modelBoot = `(()=>{const ids=${JSON.stringify(ids)},of=${JSON.stringify(bySlug)};let m=null;try{m=localStorage.getItem('camera-model');if(!ids.includes(m)){m=null;const b=(JSON.parse(localStorage.getItem('gear-bag')||'{}').body||[]).find(x=>Object.hasOwn(of,x));if(b){m=of[b];localStorage.setItem('camera-model',m)}}}catch{}document.documentElement.dataset.model=ids.includes(m)?m:'zve10'})()`;
