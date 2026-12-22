/** Chấm ảnh thực hành theo thông số máy ghi trong file và độ sáng điểm ảnh. Thuần, chạy trong trình duyệt và Node; tiêu chí từng bài ở data/practice.json. */
import { flashFired, formatAperture, formatBias, formatExposure, type Exif } from "./exif.ts";

type Range = { min?: number; max?: number };
export type Check = { label: string; fix: string } & (
  | { t: "program"; is: number[] }
  | { t: "metering"; is: number[] }
  /** Tốc độ không chậm hơn 1 chia tiêu cự tương đương. */
  | { t: "handheld" }
  /** giây */
  | ({ t: "shutter" } & Range)
  | ({ t: "aperture" } & Range)
  | ({ t: "iso" } & Range)
  /** mm, tương đương full-frame */
  | ({ t: "focal" } & Range)
  | { t: "bias"; is: "any" | "plus" | "minus" }
  /** Cân bằng trắng không phải AWB */
  | { t: "wb" }
  | { t: "flash" }
  /** Phần khung cháy trắng, đen kịt: 0 đến 1 */
  | ({ t: "bright" } & Range)
  | ({ t: "dark" } & Range)
);
export type Practice = { task: string; checks: Check[] };

/** Phần khung cháy trắng và đen kịt của ảnh. */
export type Tones = { bright: number; dark: number };

/** ok: đạt; no: chưa đạt; unknown: file không ghi thông số này. value: số đo được, để hiện cạnh tiêu chí. */
export type Result = { state: "ok" | "no" | "unknown"; value?: string };

const FULL_FRAME = /^(ILCE-[179]|ZV-E1$|ILME-FX3$)/;
const APS_C = /^(ILCE-[56]|ZV-E10|ILME-FX30|NEX)/;

/** Tiêu cự tương đương full-frame: số máy ghi, không có thì nhân theo khổ cảm biến của máy Sony. */
export function focal35(e: Exif): number | null {
  if (e.focalLength35) return e.focalLength35;
  if (!e.focalLength || !e.model) return null;
  if (APS_C.test(e.model)) return e.focalLength * 1.5;
  return FULL_FRAME.test(e.model) ? e.focalLength : null;
}

// Máy làm tròn tốc độ và khẩu (1/80 cho 75mm, 5.6 cho 5,657): nới 6%
const SLACK = 1.06;
const inRange = (v: number, { min, max }: Range) => (min === undefined || v * SLACK >= min) && (max === undefined || v <= max * SLACK);
const verdict = (ok: boolean, value?: string | null): Result => ({ state: ok ? "ok" : "no", ...(value && { value }) });
const UNKNOWN: Result = { state: "unknown" };
const percent = (v: number) => `${(v * 100).toLocaleString("vi-VN", { maximumFractionDigits: v < 0.1 ? 1 : 0 })}%`;

export function evaluate(c: Check, e: Exif, tones: Tones | null, names: { program: Record<number, string>; metering: Record<number, string> }): Result {
  switch (c.t) {
    case "program":
      return e.exposureProgram ? verdict(c.is.includes(e.exposureProgram), names.program[e.exposureProgram]) : UNKNOWN;
    case "metering":
      return e.meteringMode ? verdict(c.is.includes(e.meteringMode), names.metering[e.meteringMode]) : UNKNOWN;
    case "handheld": {
      const mm = focal35(e);
      return e.exposureTime && mm ? verdict(e.exposureTime <= SLACK / mm, `${formatExposure(e.exposureTime)}, ${Math.round(mm)}mm`) : UNKNOWN;
    }
    case "shutter":
      return e.exposureTime ? verdict(inRange(e.exposureTime, c), formatExposure(e.exposureTime)) : UNKNOWN;
    case "aperture":
      return e.fNumber ? verdict(inRange(e.fNumber, c), formatAperture(e.fNumber)) : UNKNOWN;
    case "iso":
      return e.iso ? verdict(inRange(e.iso, c), `ISO ${e.iso}`) : UNKNOWN;
    case "focal": {
      const mm = focal35(e);
      return mm ? verdict(inRange(mm, c), `${Math.round(mm)}mm`) : UNKNOWN;
    }
    case "bias": {
      const ev = e.exposureBias;
      if (ev === null) return UNKNOWN;
      return verdict(c.is === "plus" ? ev > 0 : c.is === "minus" ? ev < 0 : ev !== 0, formatBias(ev));
    }
    case "wb":
      return e.whiteBalance === null ? UNKNOWN : verdict(e.whiteBalance === 1, e.whiteBalance === 1 ? null : "AWB");
    case "flash": {
      const fired = flashFired(e);
      return fired === null ? UNKNOWN : verdict(fired);
    }
    case "bright":
    case "dark": {
      if (!tones) return UNKNOWN;
      const v = tones[c.t];
      return verdict((c.min === undefined || v >= c.min) && (c.max === undefined || v <= c.max), percent(v));
    }
  }
}

/** Đếm điểm ảnh gần trắng tuyệt đối (cả ba kênh từ 250) và gần đen (cả ba kênh tới 8) trong dữ liệu RGBA. */
export function tonesOf(rgba: Uint8ClampedArray | Uint8Array): Tones {
  const total = Math.floor(rgba.length / 4);
  let bright = 0;
  let dark = 0;
  for (let i = 0; i < total * 4; i += 4) {
    const lo = Math.min(rgba[i], rgba[i + 1], rgba[i + 2]);
    const hi = Math.max(rgba[i], rgba[i + 1], rgba[i + 2]);
    if (lo >= 250) bright++;
    else if (hi <= 8) dark++;
  }
  return total ? { bright: bright / total, dark: dark / total } : { bright: 0, dark: 0 };
}
