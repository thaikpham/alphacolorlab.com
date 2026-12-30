"use client";

import { cameraModels, colorBank } from "@/app/content";
import { useModel } from "@/lib/model";
import { InfoTip } from "./InfoTip";
import { LinkRow } from "./LinkRow";
import { ModelPicker } from "./ModelPicker";

const E = colorBank.enter;

/** Ba bước nhập một công thức trên máy đang chọn, kèm bài dạy. */
export function EnterRecipe({ gamma, wbMode }: { gamma: string; wbMode: "awb" | "ctemp" }) {
  const model = useModel();
  const camera = cameraModels.find((m) => m.id === model)!;
  const paths = E.paths[camera.menu];
  return (
    <>
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{E.title}</h2>
        <InfoTip entry={E.tip} />
      </div>
      <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        <div className="p-4">
          <ModelPicker label={E.camera} />
          {gamma === "S-Cinetone" && camera.menu === "legacy" && <p className="mt-4 rounded-control bg-warning-fill px-3 py-2.5 text-callout text-label text-pretty">{E.noCinetone(camera.name)}</p>}
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-callout text-label marker:text-secondary">
            <li className="text-pretty">{E.wb(paths.wb, E.wbItem[wbMode])}</li>
            <li className="text-pretty">{E.pp(paths.pp)}</li>
            <li className="text-pretty">{E.values}</li>
          </ol>
        </div>
        {E.learn.map((l) => <LinkRow key={l.href} href={l.href} title={l.title} />)}
      </div>
    </>
  );
}
