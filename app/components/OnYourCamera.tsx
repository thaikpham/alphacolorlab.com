"use client";

import { blog, cameraModels } from "@/app/content";
import type { Apply } from "@/lib/apply";
import { setModel, useModel } from "@/lib/model";
import { InfoTip } from "./InfoTip";
import { LinkRow } from "./LinkRow";
import { Segmented } from "./Segmented";

const O = blog.onCamera;

/** Phần "Trên máy của bạn" ngay sau thân bài: cách làm trên máy đang chọn, công thức màu hợp bài và lối sang Tạo bộ M1–M4 (chỉ ZV-E10 tạo được file). Đổi máy ở đây là đổi "Máy của bạn" trên cả trang. */
export function OnYourCamera({ apply }: { apply: Apply }) {
  const model = useModel();
  const links = [
    ...apply.recipes.map((r) => ({ ...r, trailing: O.recipe })),
    ...(apply.console && model === "zve10" ? [{ href: "/console", title: O.console, trailing: O.consoleApp }] : []),
  ];
  return (
    <section className="mb-12">
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{O.title}</h2>
        <InfoTip entry={O.tip} />
      </div>
      <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        <div className="px-4 py-4">
          <Segmented options={cameraModels.map((m) => ({ value: m.id, label: m.name }))} value={model} onChange={setModel} label={O.title} mode="radio" optionClass="min-h-11 px-3 text-subhead" />
          <p className="mt-4 text-callout text-label text-pretty">{apply.tips[model]}</p>
        </div>
        {links.map((l) => <LinkRow key={l.href} href={l.href} title={l.title} trailing={l.trailing} />)}
      </div>
    </section>
  );
}
