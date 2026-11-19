// Nhóm tham số của bảng giải mã, theo 4 công đoạn trong trình sửa ô nhớ của app (STAGE_ROWS, App.Alphacolorlab).
// Thuần, không đọc đĩa và không import gì: client-safe (DecodeTable là "use client"). Không import table.ts hay status.ts.
// Id không nằm trong nhóm nào rơi vào "other" (Khác), đứng cuối và chỉ hiện khi có hàng.

export type DecodeGroupKey = "exposure" | "af" | "color" | "display" | "other";

// Thứ tự nhóm và thứ tự id trong nhóm theo danh sách đã chốt.
export const DECODE_GROUPS: readonly { key: DecodeGroupKey; ids: readonly string[] }[] = [
  {
    key: "exposure",
    ids: [
      "shootMode", "aperture", "shutter", "iso", "isoMin", "isoMax", "isoUpper",
      "isoAutoMinSS", "isoAutoMinSSSpeed", "metering", "expComp", "exp-comp-set", "flash-mode", "steady-shot",
      "e-front-curtain", "shutter-type", "dial-wheel-ev-comp", "dro",
    ],
  },
  { key: "af", ids: ["focusMode", "focusArea", "facePriority", "pre-af"] },
  {
    key: "color",
    ids: ["wb", "wbKelvin", "wbShiftAuto", "wbShiftCTemp", "awb-priority", "softSkin", "pictureProfile", "ppGamma", "ppColorMode", "ppLevels"],
  },
  { key: "display", ids: ["autoReview", "live-view-display"] },
  { key: "other", ids: [] },
];

// Chia hàng theo nhóm. Nhóm không có hàng nào thì bỏ; trong nhóm giữ thứ tự của ids, id lạ giữ thứ tự đầu vào.
export function groupDecodeRows<T extends { settingId: string }>(rows: readonly T[]): { key: DecodeGroupKey; rows: T[] }[] {
  const home = new Map<string, DecodeGroupKey>();
  const pos = new Map<string, number>();
  for (const g of DECODE_GROUPS) {
    g.ids.forEach((id, i) => {
      home.set(id, g.key);
      pos.set(id, i);
    });
  }
  return DECODE_GROUPS.map((g) => ({
    key: g.key,
    rows: rows
      .filter((row) => (home.get(row.settingId) ?? "other") === g.key)
      .sort((a, b) => (pos.get(a.settingId) ?? 0) - (pos.get(b.settingId) ?? 0)),
  })).filter((g) => g.rows.length > 0);
}
