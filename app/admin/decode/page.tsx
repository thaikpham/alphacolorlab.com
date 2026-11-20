import { notFound } from "next/navigation";
import { decodeConsole } from "@/app/content";
import { decodeTable } from "@/lib/decode/table";
import { MODELS, modelSummary } from "@/lib/decode/matrix";
import type { ModelSummary } from "@/lib/decode/matrix";
import type { DecodeModel } from "@/lib/decode/types";
import observedJson from "@/data/decode-observed.json";
import { AdminDecode } from "./AdminDecode";
import type { Candidate } from "./Candidates";

export const metadata = {
  title: decodeConsole.admin.title,
  robots: { index: false, follow: false },
};

// Chỉ chạy khi npm run dev; production trả 404. Bảng tham số, số liệu máy và ứng viên tính trên server rồi truyền thẳng vào AdminDecode.
export default function AdminDecodePage() {
  if (process.env.NODE_ENV === "production") notFound();
  const summaries = Object.fromEntries(MODELS.map((m) => [m, modelSummary(m)])) as Record<DecodeModel, ModelSummary>;
  const candidates = (observedJson as unknown as { candidates: Candidate[] }).candidates;
  return (
    <div className="mx-auto max-w-page px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-title font-normal mb-8">{decodeConsole.admin.title}</h1>
      <AdminDecode rows={decodeTable()} summaries={summaries} candidates={candidates} />
    </div>
  );
}
