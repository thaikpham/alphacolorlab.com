// Gọi /admin/decode/plan để lấy đúng một lượt. Ném lỗi khi mạng hỏng hoặc server trả lỗi; signal để hủy khi lượt đã cũ.
// Route chỉ mở khi npm run dev (production trả 404).
import type { Mission } from "@/lib/decode/types";
import type { PlanYield } from "@/lib/decode/plan";
import type { PlanRequest } from "@/lib/decode/planRequest";

export type PlanResponse = { mission: Mission; yield: PlanYield };

export async function fetchPlan(req: PlanRequest, signal?: AbortSignal): Promise<PlanResponse> {
  const res = await fetch("/admin/decode/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
    cache: "no-store",
    signal,
  });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; mission?: Mission; yield?: PlanYield } | null;
  if (!res.ok || !data?.ok || !data.mission || !data.yield) throw new Error("plan-failed");
  return { mission: data.mission, yield: data.yield };
}
