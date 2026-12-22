"use client";

import type { ReactNode } from "react";
import { blog } from "@/app/content";
import { checkId, markCheck, useChecks } from "@/lib/checks";
import { InfoTip } from "./InfoTip";

/** Danh sách kiểm trong bài viết: tick được từng câu, lưu trên máy (lib/checks.ts). `node` là câu đã dựng sẵn trên server (RichText); cả hàng là vùng bấm, liên kết trong câu vẫn mở được. */
export function Checklist({ articleId, label, items }: { articleId: string; label: string; items: { text: string; node: ReactNode }[] }) {
  const checks = useChecks();
  const rows = items.map((item) => ({ ...item, mark: checkId(articleId, item.text) }));
  const done = rows.filter((r) => checks.includes(r.mark)).length;
  return (
    <div role="group" aria-label={label}>
      <div className="mb-2 flex items-center gap-1.5 px-4 text-footnote text-secondary">
        <span className="font-semibold">{label}</span>
        <InfoTip entry={blog.detail.checklistTip} />
        <span className="ml-auto tabular-nums">{blog.course.chapterProgress(done, rows.length)}</span>
      </div>
      <ul className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        {rows.map((r) => (
          <li key={r.mark}>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 px-4 py-3 transition-colors duration-micro ease-ios hover:bg-fill">
              <input type="checkbox" checked={checks.includes(r.mark)} onChange={() => markCheck(r.mark)} className="mt-0.5 size-5 flex-shrink-0 accent-success" />
              <span className="min-w-0 flex-1 break-words text-callout text-label">{r.node}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
