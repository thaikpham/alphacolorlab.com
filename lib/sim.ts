/** Mô phỏng ảnh cho phần Thử ngay: phần quang học và xử lý điểm ảnh thuần, chạy trong trình duyệt và Node (test/sim.test.ts). Vẽ ở app/components/PhotoSim.tsx. */

export type SimKind = "exposure" | "blur" | "shutter" | "white";

/** Trang nào có mô phỏng nào: ghi chú gốc và bài học dạy đúng điều đó. */
export const SIMS: Record<string, SimKind> = {
  "/blog/kien-thuc/tam-giac-phoi-sang": "exposure",
  "/blog/kien-thuc/do-sau-truong-anh-va-xoa-phong": "blur",
  "/blog/kien-thuc/toc-do-man-trap": "shutter",
  "/blog/kien-thuc/can-bang-trang-va-nhiet-do-mau": "white",
  "/blog/che-do-m-ba-buoc": "exposure",
  "/blog/xoa-phong-voi-ong-kit": "blur",
  "/blog/anh-mo-vi-rung-tay": "shutter",
  "/blog/khi-nao-roi-awb": "white",
};

/* ---------- Thông số ---------- */
export const F_STOPS = [2.8, 4, 5.6, 8, 11, 16];
/** Mẫu số của tốc độ: 1/1000 đến 1/15 giây. */
export const SPEEDS = [1000, 500, 250, 125, 60, 30, 15];
export const ISOS = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
export const LENS_F = [2.8, 5.6, 11, 22];
export const FOCALS = [16, 35, 50];
export const NEAR = [1.5, 2.5, 5];
export const BACK = [0.5, 3, 10];
export const LIGHTS = { bulb: 3000, sun: 5500, shade: 8000 } as const;
export type Light = keyof typeof LIGHTS;

/** Lệch sáng (EV) của bộ khẩu, tốc, ISO theo vị trí trong ba dãy trên; mỗi nấc đúng 1 stop. Đúng sáng: f/4, 1/250, ISO 400. */
export const evOf = (f: number, s: number, iso: number) => 1 - f + (s - 2) + (iso - 2);

/** Khung ảnh APS-C cao 15,6mm. Đường kính vệt mờ của nền, tính bằng phần của chiều cao khung: f²/(N(s−f)) × b/(s+b). s, b tính bằng mét. */
const SENSOR = 15.6;
export const blurOf = (focal: number, n: number, near: number, back: number) => ((focal * focal) / (n * (near * 1000 - focal))) * (back / (near + back)) / SENSOR;
/** Chiều cao cảnh thấy được ở khoảng cách s (mét). */
export const fieldOf = (focal: number, near: number) => (SENSOR / focal) * near;
/** Người chạy khoảng 3 m/giây; vệt nhòe tính bằng phần của chiều cao khung, khung cao `field` mét. */
export const motionOf = (t: number, field: number) => (3 * t) / field;
/** Rung tay: ở mốc 1 chia tiêu cự tương đương, vệt dài khoảng 1/300 chiều cao khung. */
export const shakeOf = (t: number, focal35: number) => (t * focal35) / 300;
/** Vệt ngắn hơn mức này thì mắt vẫn thấy nét ở cỡ ảnh trên trang. */
export const SHARP = 1 / 280;

/** Độ lệch cân bằng trắng tính bằng mired: dương là ảnh ngả vàng, âm là ngả xanh. */
export const miredShift = (light: number, set: number) => 1e6 / light - 1e6 / set;

/** Màu của nguồn sáng theo nhiệt độ (xấp xỉ vật đen, giá trị tuyến tính 0 đến 1). */
export function kelvinRgb(k: number): [number, number, number] {
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  const lin = (v: number) => toLinear(Math.min(255, Math.max(1, v)) / 255);
  return [lin(r), lin(g), lin(b)];
}
/** Hệ số ba kênh khi cảnh ở nhiệt độ `light` mà máy đặt `set`; kênh lục giữ 1. */
export function whiteGains(light: number, set: number): [number, number, number] {
  const a = kelvinRgb(light);
  const b = kelvinRgb(set);
  const g = a[1] / b[1];
  return [a[0] / b[0] / g, 1, a[2] / b[2] / g];
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/* ---------- Điểm ảnh ---------- */
/** Lớp ảnh RGBA đã nhân sẵn alpha, 0 đến 255. */
export type Layer = { w: number; h: number; px: Float32Array };

export function layerOf(rgba: Uint8ClampedArray, w: number, h: number): Layer {
  const px = new Float32Array(rgba.length);
  for (let i = 0; i < rgba.length; i += 4) {
    const a = rgba[i + 3] / 255;
    px[i] = rgba[i] * a;
    px[i + 1] = rgba[i + 1] * a;
    px[i + 2] = rgba[i + 2] * a;
    px[i + 3] = rgba[i + 3];
  }
  return { w, h, px };
}

/** Làm mờ hộp ba lượt mỗi chiều, gần giống đốm mờ tròn của ống kính. r: bán kính, px. */
export function soften(src: Layer, r: number): Layer {
  const k = Math.round(r / 1.6);
  if (k < 1) return src;
  const { w, h } = src;
  let a: Float32Array = src.px;
  let b: Float32Array = new Float32Array(a.length);
  const pass = (n: number, m: number, step: number, line: number) => {
    const inv = 1 / (2 * k + 1);
    for (let j = 0; j < m; j++)
      for (let c = 0; c < 4; c++) {
        const o = j * line + c;
        const at = (i: number) => a[o + Math.min(n - 1, Math.max(0, i)) * step];
        let sum = 0;
        for (let i = -k; i <= k; i++) sum += at(i);
        for (let i = 0; i < n; i++) {
          b[o + i * step] = sum * inv;
          sum += at(i + k + 1) - at(i - k);
        }
      }
    [a, b] = [b, a === src.px ? new Float32Array(a.length) : a];
  };
  for (let i = 0; i < 3; i++) {
    pass(w, h, 4, w * 4);
    pass(h, w, w * 4, 4);
  }
  return { w, h, px: a };
}

/** Kéo vệt theo một hướng: trung bình các bản dịch dọc đoạn (dx, dy) px. */
export function streak(src: Layer, dx: number, dy: number): Layer {
  const n = Math.min(48, Math.ceil(Math.hypot(dx, dy)) + 1);
  if (n < 3) return src;
  const { w, h } = src;
  const out = new Float32Array(src.px.length);
  for (let s = 0; s < n; s++) {
    const f = s / (n - 1) - 0.5;
    const ox = Math.round(dx * f);
    const oy = Math.round(dy * f);
    for (let y = 0; y < h; y++) {
      const row = Math.min(h - 1, Math.max(0, y + oy)) * w;
      for (let x = 0; x < w; x++) {
        const i = (row + Math.min(w - 1, Math.max(0, x + ox))) * 4;
        const o = (y * w + x) * 4;
        out[o] += src.px[i];
        out[o + 1] += src.px[i + 1];
        out[o + 2] += src.px[i + 2];
        out[o + 3] += src.px[i + 3];
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] /= n;
  return { w, h, px: out };
}

/** Đặt lớp trên lên lớp dưới. */
export function over(under: Layer, top: Layer): Layer {
  const px = new Float32Array(under.px.length);
  for (let i = 0; i < px.length; i += 4) {
    const k = 1 - top.px[i + 3] / 255;
    for (let c = 0; c < 4; c++) px[i + c] = top.px[i + c] + under.px[i + c] * k;
  }
  return { w: under.w, h: under.h, px };
}

/** Xuất ra điểm ảnh hiển thị: nhân sáng từng kênh theo thang tuyến tính (cháy ở 255), thêm nhiễu độ lệch `noise`. Nhiễu cố định theo vị trí để ảnh không nhấp nháy khi kéo. */
export function develop(src: Layer, out: Uint8ClampedArray, { gains = [1, 1, 1], noise = 0 }: { gains?: [number, number, number]; noise?: number } = {}) {
  const luts = gains.map((g) => Float32Array.from({ length: 256 }, (_, v) => toSrgb(Math.min(1, toLinear(v / 255) * g)) * 255));
  let seed = 12345;
  for (let i = 0; i < src.px.length; i += 4) {
    let n = 0;
    if (noise) {
      seed = (seed * 16807) % 2147483647;
      const a = seed / 2147483647;
      seed = (seed * 16807) % 2147483647;
      n = (a + seed / 2147483647 - 1) * 2.45 * noise;
    }
    for (let c = 0; c < 3; c++) out[i + c] = luts[c][Math.min(255, Math.round(src.px[i + c]))] + n;
    out[i + 3] = 255;
  }
}

/** Độ lệch chuẩn của nhiễu ở vị trí ISO trong ISOS: nhân căn 2 mỗi stop. */
export const noiseOf = (iso: number) => 1.6 * 2 ** (iso / 2);
