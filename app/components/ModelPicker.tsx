"use client";

import { cameraModels } from "@/app/content";
import { setModel, useModel } from "@/lib/model";
import { Segmented } from "./Segmented";

/** Chọn "Máy của bạn" trong các máy có hướng dẫn. Đổi ở một nơi là đổi trên cả trang. */
export function ModelPicker({ label }: { label: string }) {
  return <Segmented options={cameraModels.map((m) => ({ value: m.id, label: m.name }))} value={useModel()} onChange={setModel} label={label} mode="radio" optionClass="min-h-11 px-1 text-footnote sm:px-3 sm:text-subhead" />;
}
