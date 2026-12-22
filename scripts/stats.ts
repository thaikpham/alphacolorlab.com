/** npm run stats [-- số ngày]: bảng giáo trình từ thống kê ẩn danh, theo thứ tự bài. Chỉ đọc.
 * Cần biến môi trường CLOUDFLARE_ACCOUNT_ID và CLOUDFLARE_API_TOKEN (quyền Account Analytics: Read). Không ghi token vào repo. */
import { course } from "../lib/blog.ts";
import { rawQuizzes } from "../lib/quizzes.ts";
import { STATS_DATASET } from "../lib/stats.ts";

const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } = process.env;
const days = Math.min(90, Math.max(1, Math.trunc(Number(process.argv[2] ?? 30)) || 30));
if (!account || !token) {
  console.error("Thiếu CLOUDFLARE_ACCOUNT_ID hoặc CLOUDFLARE_API_TOKEN.");
  process.exit(1);
}

const sql = `SELECT blob1 AS e, blob2 AS h, double1 AS q, SUM(_sample_interval) AS n FROM ${STATS_DATASET} WHERE timestamp > NOW() - INTERVAL '${days}' DAY GROUP BY e, h, q FORMAT JSON`;
const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/analytics_engine/sql`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: sql });
if (!res.ok) {
  console.error(`Cloudflare trả ${res.status}: ${(await res.text()).slice(0, 300)}`);
  process.exit(1);
}
const rows = ((await res.json()) as { data: { e: string; h: string; q: number; n: number | string }[] }).data;
const sum = (e: string, h: string, q?: number) => rows.filter((r) => r.e === e && r.h === h && (q === undefined || Number(r.q) === q)).reduce((s, r) => s + Number(r.n), 0);

console.log(`${days} ngày qua. Mở bài, đạt quiz, tỷ lệ đạt trên số lần mở.\n`);
for (const c of course()) {
  console.log(`Chặng ${c.n}: ${c.title}`);
  for (const l of c.lessons) {
    const open = sum("open", l.href);
    const pass = sum("pass", l.href);
    console.log(`  ${String(open).padStart(6)} ${String(pass).padStart(6)} ${open ? `${Math.round((pass / open) * 100)}%`.padStart(5) : "    -"}  ${l.title}`);
  }
}
const hard = Object.entries(rawQuizzes).flatMap(([h, qs]) => qs.map((x, i) => ({ text: x.q, h, n: sum("miss", h, i) }))).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 10);
if (hard.length) console.log("\nCâu sai nhiều nhất");
for (const x of hard) console.log(`  ${String(x.n).padStart(6)}  ${x.text}  (${x.h})`);
