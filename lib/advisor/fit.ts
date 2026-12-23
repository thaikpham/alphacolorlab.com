/** Máy nào không hợp với câu trả lời, và vì sao. Thuần, client-safe: trang hỏi dùng để loại dần cả danh sách máy trong Product Wiki, score.ts chỉ chọn trong số máy còn lại.
 * Dữ kiện từng máy (CameraFacts) do server ghép từ data/products.json và data/advisor-cameras.json (lib/advisor/cameras.ts). */
import { rangeOf, STRETCH } from "./budget.ts";
import { painsOf, videoOnly, wantsLight } from "./kits.ts";
import type { Answers } from "./questions.ts";

export type CameraFacts = {
  slug: string;
  /** 0: 1/2.3 inch, 1: 1 inch, 2: APS-C, 3: full-frame */
  sensor: number;
  /** Gam, kể cả pin khi có số liệu. */
  grams: number;
  stab: "ibis" | "optical" | "electronic" | "none";
  /** Bậc của máy trong dòng Sony, 0 (cơ bản) tới 12 (chuyên nghiệp). Không phải giá. */
  lv: number;
  /** 0: không bám mắt, 1: Eye AF, 2: Real-time Tracking, 3: nhận diện chủ thể bằng AI */
  af: number;
  evf: boolean;
  flip: boolean;
  mic: boolean;
  slots: number;
  /** Khả năng quay phim, 0 tới 3. */
  video: number;
  burst: number;
  /** Ống liền thân: tiêu cự quy đổi nhỏ nhất, lớn nhất, khẩu lớn nhất. */
  lens?: number[];
  /** Có máy đời sau cùng dòng. */
  newer?: string;
  /** Đang bán ở cửa hàng Việt Nam: 2 là mẫu nhiều người mua, 1 là có người mua. Không ghi là chưa rõ. */
  shop?: number;
  /** Triệu đồng: máy kèm ống rẻ nhất dùng được, giá bán lẻ đề xuất. Không ghi là chưa có giá. */
  from?: number;
  /** Máy làm riêng cho một việc. */
  for?: string;
};

export const REASONS = ["simple", "basic", "short", "narrow", "fixed", "small", "af", "evf", "flip", "mic", "photo", "video", "shake", "heavy", "newer", "pro", "entry", "much", "over"] as const;
export type Reason = (typeof REASONS)[number];

/** Thân máy nặng hơn mức này thì cộng ống nhẹ nhất cũng khó dưới 800 g. */
const LIGHT_BODY = 600;

/** Lý do đầu tiên loại máy này, null là còn hợp. Thêm câu trả lời thì chỉ loại thêm, không máy nào quay lại. */
export function outOf(c: CameraFacts, a: Answers): Reason | null {
  const use = a.use?.[0], pains = painsOf(a), pace = a.pace?.[0], worry = a.worry?.[0];
  if (!Object.entries(a).some(([q, v]) => q !== "start" && v.length)) return null;
  const has = (...xs: string[]) => xs.includes(use ?? "") || xs.some((x) => pains.includes(x));
  const film = videoOnly(a);
  // Đã chọn khoảng đầu tư thì giá quyết định, không đoán theo bậc máy
  const range = rangeOf(a), top = range?.[1] ?? Infinity;
  const [min, max] = c.lens ?? [0, Infinity];
  // Chim thú cần kéo xa 400 mm; khách ngại cồng kềnh thì 200 mm, nên chờ biết điều đó rồi mới loại tiếp
  const reach = use === "wild" ? (worry && !wantsLight(a) ? 400 : 200) : has("reach") ? 200 : 0;

  if (c.sensor === 0 && c.video === 0) return "simple";
  if (max < reach) return "short";
  if (min > 28 && (has("wide", "travel", "content") || a.look?.[0] === "scene")) return "narrow";
  if (c.lens && (has("client", "stage", "product") || worry === "wrong" || pace === "work")) return "fixed";
  if (c.sensor < 2 && has("noise", "bokeh", "people")) return "small";
  if (c.sensor < 2 && a.look?.[0] === "bokeh") return "small";
  if (c.af < 2 && has("kids", "client", "stage", "wild", "blur", "content")) return "af";
  // Dưới 25 triệu thì máy không kính ngắm vẫn đáng xét, nên chờ biết khoảng đầu tư
  if (!c.evf && a.medium?.[0] === "photo" && (a.spend || a.start?.[0] === "own") && top > 25) return "evf";
  if (!c.flip && use === "content") return "flip";
  if (!c.mic && use === "content") return "mic";
  if (c.for === "photo" && film) return "photo";
  if (c.for === "video" && a.medium && !film) return "video";
  if (c.video === 0 && a.medium && a.medium[0] !== "photo") return "basic";
  if (c.stab === "none" && has("shake")) return "shake";
  if (c.grams > LIGHT_BODY && worry === "bulky") return "heavy";
  if (c.newer && worry === "old" && top > 40) return "newer";
  if (c.lv >= 10 && (worry === "hard" || worry === "dust")) return "pro";
  if (c.lv <= 2 && top > 25 && (pace === "once" || pace === "work")) return "entry";
  if (!range && ((pace === "try" && c.lv > 7) || (pace === "grow" && c.lv > 9))) return "much";
  if (a.spend && (c.from ?? 0) > top * STRETCH) return "over";
  return null;
}
