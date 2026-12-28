/** Thống kê ẩn danh. Giáo trình: mở bài, sai một câu, đạt quiz. Hành trình khách: chọn lối ở trang chủ, xong tư vấn, nhận máy của mình, tải bộ M1–M4.
 * Mỗi lần là một dòng gồm tên sự kiện và nơi xảy ra. Không mã người dùng, không cookie, không IP, không câu trả lời tư vấn.
 * Chủ dự án quyết 2026-12-22: chỉ thống kê ẩn danh. Không thêm trường nào nối được các dòng của cùng một người. */

/** Bật khi đã bật Workers Analytics Engine trên Cloudflare và mở khối analytics_engine_datasets trong wrangler.jsonc (test/stats.test.ts giữ hai chỗ khớp nhau). */
export const STATS_ON = false;
export const STATS_DATASET = "alphacolorlab_course";

/** Ba lối ở trang chủ */
export const NEEDS = ["buy", "own", "color"] as const;
const LESSON_EVENTS = ["open", "miss", "pass"] as const;
/** need: chọn một lối ở trang chủ; advice: xem được kết quả tư vấn; own: bấm "Tôi có máy này"; zip: tải bộ M1–M4 */
export const JOURNEY_EVENTS = ["need", "advice", "own", "zip"] as const;
export type Stat = {
  /** open: mở bài; miss: sai câu số q; pass: đạt quiz; còn lại xem JOURNEY_EVENTS */
  e: (typeof LESSON_EVENTS)[number] | (typeof JOURNEY_EVENTS)[number];
  /** Đường dẫn bài; với hành trình là lối đã chọn (NEEDS), "advice", slug máy hoặc id bộ */
  h: string;
  /** Vị trí câu hỏi trong bài */
  q?: number;
};

export type Known = {
  /** Số câu hỏi của từng bài */
  counts: Record<string, number>;
  /** Slug các máy ảnh và id các bộ M1–M4 công khai */
  bodies: string[];
  sets: string[];
};

/** Chỉ nhận sự kiện đã biết ở bài, máy và bộ có thật. Trường lạ bị bỏ. */
export function parseStat(raw: string, { counts, bodies, sets }: Known): Stat | null {
  if (raw.length > 300) return null;
  try {
    const v = JSON.parse(raw) as Record<string, unknown> | null;
    const h = v?.h;
    if (typeof h !== "string") return null;
    const journey = JOURNEY_EVENTS.find((x) => x === v?.e);
    if (journey) return ({ need: NEEDS, advice: ["advice"], own: bodies, zip: sets } as Record<string, readonly string[]>)[journey].includes(h) ? { e: journey, h } : null;
    const e = LESSON_EVENTS.find((x) => x === v?.e);
    if (!e || !Object.hasOwn(counts, h)) return null;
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
