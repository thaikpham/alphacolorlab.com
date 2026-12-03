// Nhãn "Mặc định" của lựa chọn Giữ trong ô: lấy từ file nền PAL/NTSC, không phải giá trị đang có trên máy. Thuần hàm, dùng được ở client.

/** Giá trị một trường trong file nền. null hoặc undefined: file nền không giải mã được trường này. */
export type BaseSide = string | number | null | undefined;

/** Chữ của nhãn Giữ, khai báo trong app/content.ts (keepCopy). */
export type KeepCopy = {
  /** Không có file nền. */
  plain: string;
  /** PAL hoặc NTSC không giải mã được trường này. */
  unknown: string;
  /** PAL và NTSC cùng giá trị. */
  same: (label: string) => string;
  /** PAL và NTSC khác nhau, PAL đứng trước. */
  differ: (pal: string, ntsc: string) => string;
};

/** Nhãn Giữ của một trường. base undefined (không có file nền) trả về copy.plain. */
export function keepLabel(
  base: { pal: BaseSide; ntsc: BaseSide } | undefined,
  label: (value: string) => string,
  copy: KeepCopy,
): string {
  if (!base) return copy.plain;
  const { pal, ntsc } = base;
  if (pal == null || ntsc == null) return copy.unknown;
  if (String(pal) === String(ntsc)) return copy.same(label(String(pal)));
  return copy.differ(label(String(pal)), label(String(ntsc)));
}

/** Nhãn theo bảng giá trị. Giá trị không có trong bảng thì hiện nguyên văn. */
export function mapLabel(map: Record<string, string>): (value: string) => string {
  return (value) => map[value] ?? value;
}
