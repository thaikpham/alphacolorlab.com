/** Thống kê ẩn danh của giáo trình: mỗi lần mở bài, sai một câu, đạt quiz là một dòng gồm tên sự kiện và đường dẫn bài. Không mã người dùng, không cookie, không IP.
 * Chủ dự án quyết 2026-12-22: chỉ thống kê ẩn danh. Không thêm trường nào nối được các dòng của cùng một người. */

/** Bật khi đã bật Workers Analytics Engine trên Cloudflare và mở khối analytics_engine_datasets trong wrangler.jsonc (test/stats.test.ts giữ hai chỗ khớp nhau). */
export const STATS_ON = false;
export const STATS_DATASET = "alphacolorlab_course";

export const STAT_EVENTS = ["open", "miss", "pass"] as const;
export type Stat = {
  /** open: mở bài; miss: sai câu số q; pass: đạt quiz */
  e: (typeof STAT_EVENTS)[number];
  /** Đường dẫn bài */
  h: string;
  /** Vị trí câu hỏi trong bài */
  q?: number;
};

/** Chỉ nhận đúng ba sự kiện của bài có thật; `counts` là số câu hỏi của từng bài. Trường lạ bị bỏ. */
export function parseStat(raw: string, counts: Record<string, number>): Stat | null {
  if (raw.length > 300) return null;
  try {
    const v = JSON.parse(raw) as Record<string, unknown> | null;
    const e = STAT_EVENTS.find((x) => x === v?.e);
    const h = v?.h;
    if (!e || typeof h !== "string" || !Object.hasOwn(counts, h)) return null;
    if (e !== "miss") return { e, h };
    const q = v?.q;
    return Number.isInteger(q) && (q as number) >= 0 && (q as number) < counts[h] ? { e, h, q: q as number } : null;
  } catch {
    return null;
  }
}

/** Trình duyệt xin không theo dõi thì không gửi gì. */
export const optedOut = (n: { doNotTrack?: string | null; globalPrivacyControl?: boolean }) => n.doNotTrack === "1" || n.globalPrivacyControl === true;

const opened = new Set<string>();
/** Gửi một sự kiện; mỗi bài chỉ tính một lần mở cho mỗi lần tải trang. Lỗi mạng thì bỏ qua. */
export function track(s: Stat) {
  if (!STATS_ON || optedOut(navigator as Navigator & { globalPrivacyControl?: boolean })) return;
  if (s.e === "open") {
    if (opened.has(s.h)) return;
    opened.add(s.h);
  }
  navigator.sendBeacon("/stats", JSON.stringify(s));
}
