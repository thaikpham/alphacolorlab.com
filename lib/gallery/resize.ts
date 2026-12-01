/**
 * Nén ảnh trên trình duyệt về cạnh dài 1920px, giữ tỉ lệ, xoay đúng chiều theo EXIF Orientation.
 * Canvas bỏ toàn bộ EXIF, nên EXIF phải đọc từ file gốc (readExif) trước khi gọi hàm này.
 * Thu nhỏ từng nửa một rồi mới về cỡ cuối, để ảnh 24MP không bị răng cưa trên Safari.
 */
import { fitLongEdge } from "./fit.ts";
import { LONG_EDGE } from "./types.ts";

type Canvas2D = { canvas: HTMLCanvasElement | OffscreenCanvas; ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D };

function canvas(width: number, height: number): Canvas2D {
  const c: HTMLCanvasElement | OffscreenCanvas =
    typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(width, height) : Object.assign(document.createElement("canvas"), { width, height });
  const ctx = c.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!ctx) throw new Error("canvas");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas: c, ctx };
}

async function toJpeg(c: HTMLCanvasElement | OffscreenCanvas, quality: number): Promise<Blob> {
  if ("convertToBlob" in c) return c.convertToBlob({ type: "image/jpeg", quality });
  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", quality));
}

export async function toWebJpeg(file: Blob, max = LONG_EDGE, quality = 0.86): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const target = fitLongEdge(bitmap.width, bitmap.height, max);
    let source: CanvasImageSource = bitmap;
    let w = bitmap.width;
    let h = bitmap.height;
    while (w / 2 >= target.width && h / 2 >= target.height && w / 2 > max) {
      const half = canvas(Math.round(w / 2), Math.round(h / 2));
      half.ctx.drawImage(source, 0, 0, half.canvas.width, half.canvas.height);
      source = half.canvas;
      w = half.canvas.width;
      h = half.canvas.height;
    }
    const out = canvas(target.width, target.height);
    out.ctx.drawImage(source, 0, 0, target.width, target.height);
    return { blob: await toJpeg(out.canvas, quality), ...target };
  } finally {
    bitmap.close();
  }
}
