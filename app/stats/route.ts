import { getCloudflareContext } from "@opennextjs/cloudflare";
import presetSets from "@/data/preset-sets.json";
import products from "@/data/products.json";
import { rawQuizzes } from "@/lib/quizzes";
import { parseStat, type Known } from "@/lib/stats";

type Dataset = { writeDataPoint(p: { blobs: string[]; doubles: number[]; indexes: string[] }): void };

const known: Known = {
  counts: Object.fromEntries(Object.entries(rawQuizzes).map(([href, qs]) => [href, qs.length])),
  bodies: products.filter((p) => p.kind === "camera").map((p) => p.slug),
  sets: (presetSets as { id: string; unlisted?: boolean }[]).filter((s) => !s.unlisted).map((s) => s.id),
};

/** Nhận thống kê ẩn danh (lib/stats.ts) và ghi vào Workers Analytics Engine. Không đọc IP, cookie hay User-Agent. Chưa có binding (máy dev, chưa bật) thì bỏ qua. */
export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });
  const stat = parseStat(await req.text(), known);
  if (!stat) return new Response(null, { status: 400 });
  try {
    const { env } = getCloudflareContext();
    (env as unknown as { COURSE_STATS?: Dataset }).COURSE_STATS?.writeDataPoint({ blobs: [stat.e, stat.h], doubles: [stat.q ?? -1], indexes: [stat.h] });
  } catch {
    // không chạy trên Workers
  }
  return new Response(null, { status: 204 });
}
