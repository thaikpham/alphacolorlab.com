"use client";

import { blog, cameraModels } from "@/app/content";
import type { Apply } from "@/lib/apply";
import { setModel, useModel } from "@/lib/model";
import { InfoTip } from "./InfoTip";
import { LinkRow } from "./LinkRow";
import { Segmented } from "./Segmented";

const O = blog.onCamera;

/** Phần "Trên máy của bạn" ngay sau thân bài: cách làm trên máy đang chọn, và công thức màu hợp bài. Đổi máy ở đây là đổi "Máy của bạn" trên cả trang. */
export function OnYourCamera({ apply }: { apply: Apply }) {
  const model = useModel();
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
        {apply.recipes.map((r) => <LinkRow key={r.href} href={r.href} title={r.title} trailing={O.recipe} />)}
      </div>
    </section>
  );
}
