// Nhóm tham số của bảng giải mã, theo 4 công đoạn trong trình sửa ô nhớ của app (STAGE_ROWS, App.Alphacolorlab).
// Thuần, không đọc đĩa và không import gì: client-safe (DecodeTable là "use client"). Không import table.ts hay status.ts.
// Id không nằm trong nhóm nào rơi vào "other" (Khác), đứng cuối và chỉ hiện khi có hàng.

export type DecodeGroupKey = "exposure" | "af" | "color" | "display" | "other";
export type DecodeSubKey = "pp";

// 25 tham số Picture Profile (PP1) theo thứ tự menu của máy (như bộ giải mã ZV-E10).
export const PICTURE_PROFILE_IDS: readonly string[] = [
  "ppBlackLevel", "ppGamma", "ppBlackGammaRange", "ppBlackGammaLevel", "ppKneeMode", "ppKneeAutoMax", "ppKneeAutoSens", "ppKneePoint", "ppKneeSlope",
  "ppColorMode", "ppSaturation", "ppColorPhase", "ppDepthR", "ppDepthG", "ppDepthB", "ppDepthC", "ppDepthM", "ppDepthY",
  "ppDetailLevel", "ppDetailMode", "ppDetailVh", "ppDetailBw", "ppDetailLimit", "ppDetailCrisp", "ppDetailHilight",
];

export interface DecodeSubGroup {
  key: DecodeSubKey;
  ids: readonly string[];
}

export interface DecodeGroup {
  key: DecodeGroupKey;
  ids: readonly string[];
  subs?: readonly DecodeSubGroup[];
}

// Thứ tự nhóm và thứ tự id trong nhóm theo danh sách đã chốt. Nhóm con (Picture Profile) đứng sau hàng chính của nhóm.
export const DECODE_GROUPS: readonly DecodeGroup[] = [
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
    ids: ["wb", "wbKelvin", "wbShiftAuto", "wbShiftCTemp", "awb-priority", "softSkin"],
    subs: [{ key: "pp", ids: ["pictureProfile", ...PICTURE_PROFILE_IDS] }],
  },
  { key: "display", ids: ["autoReview", "live-view-display"] },
  { key: "other", ids: [] },
];

export interface DecodeGroupRows<T> {
  key: DecodeGroupKey;
  rows: T[];
  subs: { key: DecodeSubKey; rows: T[] }[];
}

// Chia hàng theo nhóm và nhóm con. Nhóm (hoặc nhóm con) không có hàng nào thì bỏ; trong nhóm giữ thứ tự của ids, id lạ giữ thứ tự đầu vào.
export function groupDecodeRows<T extends { settingId: string }>(rows: readonly T[]): DecodeGroupRows<T>[] {
  const home = new Map<string, DecodeGroupKey>();
  const sub = new Map<string, DecodeSubKey>();
  const pos = new Map<string, number>();
  for (const g of DECODE_GROUPS) {
    g.ids.forEach((id, i) => {
      home.set(id, g.key);
      pos.set(id, i);
    });
    for (const s of g.subs ?? []) {
      s.ids.forEach((id, i) => {
        home.set(id, g.key);
        sub.set(id, s.key);
        pos.set(id, i);
      });
    }
  }
  const byPos = <R extends { settingId: string }>(a: R, b: R) => (pos.get(a.settingId) ?? 0) - (pos.get(b.settingId) ?? 0);
  return DECODE_GROUPS.map((g) => {
    const mine = rows.filter((row) => (home.get(row.settingId) ?? "other") === g.key);
    return {
      key: g.key,
      rows: mine.filter((row) => !sub.has(row.settingId)).sort(byPos),
      subs: (g.subs ?? [])
        .map((s) => ({ key: s.key, rows: mine.filter((row) => sub.get(row.settingId) === s.key).sort(byPos) }))
        .filter((s) => s.rows.length > 0),
    };
  }).filter((g) => g.rows.length > 0 || g.subs.length > 0);
}
