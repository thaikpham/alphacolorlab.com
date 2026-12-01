/**
 * Đọc EXIF của ảnh JPEG, không thư viện ngoài. Chỉ lấy các thẻ Gallery cần (máy, ống, thông số phơi sáng, flash, phần mềm, ngày chụp, hướng xoay).
 * Thuần, chạy được trên trình duyệt, Worker và Node (test/galleryExif.test.ts). Không ném lỗi: file hỏng hay không có EXIF thì trả null.
 */

export interface GalleryExif {
  make: string | null;
  model: string | null;
  lens: string | null;
  /** mm */
  focalLength: number | null;
  focalLength35: number | null;
  fNumber: number | null;
  /** giây */
  exposureTime: number | null;
  iso: number | null;
  /** EV */
  exposureBias: number | null;
  /** Giá trị gốc của thẻ Flash (0x9209); bit 0 là "đã nháy". */
  flash: number | null;
  /** 1 tự động, 2 ưu tiên khẩu, 3 ưu tiên tốc, 4 chỉnh tay… (thẻ ExposureProgram) */
  exposureProgram: number | null;
  /** 0 tự động, 1 chỉnh tay */
  whiteBalance: number | null;
  software: string | null;
  /** "YYYY-MM-DDTHH:mm:ss" theo giờ máy, kèm múi giờ nếu máy có ghi (OffsetTimeOriginal) */
  takenAt: string | null;
  orientation: number | null;
  width: number | null;
  height: number | null;
}

const TAG = {
  make: 0x010f,
  model: 0x0110,
  orientation: 0x0112,
  software: 0x0131,
  dateTime: 0x0132,
  exifIfd: 0x8769,
  exposureTime: 0x829a,
  fNumber: 0x829d,
  exposureProgram: 0x8822,
  iso: 0x8827,
  dateTimeOriginal: 0x9003,
  offsetTimeOriginal: 0x9011,
  exposureBias: 0x9204,
  flash: 0x9209,
  focalLength: 0x920a,
  pixelX: 0xa002,
  pixelY: 0xa003,
  whiteBalance: 0xa403,
  focalLength35: 0xa405,
  lensModel: 0xa434,
} as const;

// Cỡ (byte) của mỗi kiểu dữ liệu TIFF
const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

type Value = string | number | null;

/** Tìm đoạn APP1 "Exif\0\0" trong JPEG, trả vị trí đầu header TIFF. */
function findTiff(b: Uint8Array): number | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let p = 2;
  while (p + 4 <= b.length) {
    if (b[p] !== 0xff) return null;
    const marker = b[p + 1];
    if (marker === 0xff) {
      p += 1; // byte đệm
      continue;
    }
    if (marker === 0xda || marker === 0xd9) return null; // hết phần header, không có EXIF
    const len = (b[p + 2] << 8) | b[p + 3];
    if (len < 2) return null;
    const start = p + 4;
    if (
      marker === 0xe1 &&
      start + 6 <= b.length &&
      b[start] === 0x45 && b[start + 1] === 0x78 && b[start + 2] === 0x69 && b[start + 3] === 0x66 && b[start + 4] === 0 && b[start + 5] === 0
    ) {
      return start + 6;
    }
    p = start + len - 2;
  }
  return null;
}

class Reader {
  private view: DataView;
  private little: boolean;
  private base: number;
  constructor(bytes: Uint8Array, base: number, little: boolean) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    this.base = base;
    this.little = little;
  }
  get size() {
    return this.view.byteLength;
  }
  u16(off: number) {
    return this.view.getUint16(this.base + off, this.little);
  }
  u32(off: number) {
    return this.view.getUint32(this.base + off, this.little);
  }
  i32(off: number) {
    return this.view.getInt32(this.base + off, this.little);
  }
  u8(off: number) {
    return this.view.getUint8(this.base + off);
  }
  inRange(off: number, len: number) {
    return off >= 0 && this.base + off + len <= this.view.byteLength;
  }
}

/** Đọc một IFD thành bảng thẻ → giá trị (chỉ giá trị đầu nếu thẻ có nhiều phần tử, trừ chuỗi). */
function readIfd(r: Reader, off: number): Map<number, Value> {
  const out = new Map<number, Value>();
  if (!r.inRange(off, 2)) return out;
  const count = r.u16(off);
  for (let i = 0; i < count; i++) {
    const e = off + 2 + i * 12;
    if (!r.inRange(e, 12)) break;
    const tag = r.u16(e);
    const type = r.u16(e + 2);
    const n = r.u32(e + 4);
    const size = TYPE_SIZE[type];
    if (!size || n === 0) continue;
    const total = size * n;
    const at = total <= 4 ? e + 8 : r.u32(e + 8);
    if (!r.inRange(at, Math.min(total, size))) continue;
    out.set(tag, readValue(r, type, n, at));
  }
  return out;
}

function readValue(r: Reader, type: number, n: number, at: number): Value {
  switch (type) {
    case 2: {
      // ASCII: cắt ở byte 0, bỏ khoảng trắng thừa
      let s = "";
      for (let i = 0; i < n && r.inRange(at + i, 1); i++) {
        const c = r.u8(at + i);
        if (c === 0) break;
        s += String.fromCharCode(c);
      }
      s = s.trim();
      return s || null;
    }
    case 1:
    case 7:
      return r.u8(at);
    case 3:
      return r.u16(at);
    case 4:
      return r.u32(at);
    case 9:
      return r.i32(at);
    case 5: {
      if (!r.inRange(at, 8)) return null;
      const d = r.u32(at + 4);
      return d === 0 ? null : r.u32(at) / d;
    }
    case 10: {
      if (!r.inRange(at, 8)) return null;
      const d = r.i32(at + 4);
      return d === 0 ? null : r.i32(at) / d;
    }
    default:
      return null;
  }
}

const str = (v: Value | undefined) => (typeof v === "string" ? v : null);
const num = (v: Value | undefined) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** "2026:12:05 09:30:12" (+ "+07:00") → "2026-12-05T09:30:12+07:00" */
function toIso(dt: string | null, offset: string | null): string | null {
  const m = dt?.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!m || m[1] === "0000") return null;
  const off = offset && /^[+-]\d{2}:\d{2}$/.test(offset) ? offset : "";
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${off}`;
}

/** Đọc EXIF từ byte của file JPEG. Không có EXIF hay file hỏng thì null. */
export function readExif(bytes: Uint8Array): GalleryExif | null {
  try {
    const tiff = findTiff(bytes);
    if (tiff === null || tiff + 8 > bytes.length) return null;
    const order = (bytes[tiff] << 8) | bytes[tiff + 1];
    if (order !== 0x4949 && order !== 0x4d4d) return null;
    const r = new Reader(bytes, tiff, order === 0x4949);
    if (r.u16(2) !== 42) return null;
    const ifd0 = readIfd(r, r.u32(4));
    const exifOff = num(ifd0.get(TAG.exifIfd));
    const ex = exifOff ? readIfd(r, exifOff) : new Map<number, Value>();
    const make = str(ifd0.get(TAG.make));
    const model = str(ifd0.get(TAG.model));
    if (!make && !model && ex.size === 0) return null;
    return {
      make,
      model,
      lens: str(ex.get(TAG.lensModel)),
      focalLength: num(ex.get(TAG.focalLength)),
      focalLength35: num(ex.get(TAG.focalLength35)) || null,
      fNumber: num(ex.get(TAG.fNumber)),
      exposureTime: num(ex.get(TAG.exposureTime)),
      iso: num(ex.get(TAG.iso)),
      exposureBias: num(ex.get(TAG.exposureBias)),
      flash: num(ex.get(TAG.flash)),
      exposureProgram: num(ex.get(TAG.exposureProgram)),
      whiteBalance: num(ex.get(TAG.whiteBalance)),
      software: str(ifd0.get(TAG.software)),
      takenAt: toIso(str(ex.get(TAG.dateTimeOriginal)) ?? str(ifd0.get(TAG.dateTime)), str(ex.get(TAG.offsetTimeOriginal))),
      orientation: num(ifd0.get(TAG.orientation)),
      width: num(ex.get(TAG.pixelX)),
      height: num(ex.get(TAG.pixelY)),
    };
  } catch {
    return null;
  }
}

/** Cỡ điểm ảnh thật của JPEG (đoạn SOF), không theo EXIF. Không phải JPEG thì null. */
export function jpegSize(b: Uint8Array): { width: number; height: number } | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let p = 2;
  while (p + 9 <= b.length) {
    if (b[p] !== 0xff) return null;
    const m = b[p + 1];
    if (m === 0xff) {
      p += 1;
      continue;
    }
    if (m === 0xd9 || m === 0xda) return null;
    const len = (b[p + 2] << 8) | b[p + 3];
    // SOF0–SOF15, trừ DHT (C4), JPG (C8), DAC (CC)
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      const height = (b[p + 5] << 8) | b[p + 6];
      const width = (b[p + 7] << 8) | b[p + 8];
      return width && height ? { width, height } : null;
    }
    if (len < 2) return null;
    p += 2 + len;
  }
  return null;
}

/** Đèn đã nháy (bit 0 của thẻ Flash). Không có thẻ thì null. */
export const flashFired = (e: GalleryExif | null) => (e?.flash == null ? null : (e.flash & 1) === 1);

/** Tên máy để nhóm: bỏ khoảng trắng thừa. Sony ghi Model như "ZV-E10", "ILCE-7M4". */
export const cameraKey = (e: GalleryExif | null) => e?.model?.replace(/\s+/g, " ").trim() || null;

/** Tốc độ màn trập: 1/125, 0.5″, 2″ */
export function formatExposure(t: number | null): string | null {
  if (!t || t <= 0) return null;
  if (t >= 0.3) return `${Number(t.toFixed(1))}″`;
  return `1/${Math.round(1 / t)}`;
}

export const formatAperture = (f: number | null) => (f ? `f/${Number(f.toFixed(1))}` : null);
export const formatFocal = (mm: number | null) => (mm ? `${Math.round(mm)} mm` : null);
export const formatIso = (iso: number | null) => (iso ? `ISO ${iso}` : null);
export function formatBias(ev: number | null): string | null {
  if (ev == null) return null;
  if (ev === 0) return "±0 EV";
  return `${ev > 0 ? "+" : "−"}${Number(Math.abs(ev).toFixed(1))} EV`;
}
