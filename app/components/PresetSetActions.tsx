"use client";

import { useState } from "react";
import { kolSets, glossary, recallGuideText } from "@/app/content";
import type { PresetSet } from "@/lib/presetSets";
import type { PresetSystem } from "@/lib/presetDownload";
import { track } from "@/lib/stats";
import { InfoTip } from "./InfoTip";

/** Tải ZIP 4 file của bộ (theo hệ PAL/NTSC đã chọn). Chỉ hiện cho ZV-E10. */
export function PresetSetActions({ set }: { set: PresetSet }) {
  const [system, setSystem] = useState<PresetSystem>("pal");
  const [failed, setFailed] = useState(false);

  const download = async () => {
    setFailed(false);
    try {
      // Import động: codec .DAT chỉ tải khi bấm, không nằm trong JS của bài viết
      const { downloadSetZip } = await import("@/lib/presetDownload");
      await downloadSetZip(set.slots.map((s) => s.settings), system, recallGuideText({ setName: set.name, labels: set.slots.map((s) => s.label) }));
      track({ e: "zip", h: set.id });
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-1.5 flex items-center gap-1.5">
          <span className="text-footnote font-medium text-secondary">{kolSets.system}</span>
          <InfoTip entry={glossary.system} />
        </div>
        <div className="flex gap-1 rounded-control bg-fill p-1">
          {(["pal", "ntsc"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSystem(v)}
              aria-pressed={system === v}
              className={`flex-1 h-11 rounded-badge text-subhead font-medium transition duration-micro ease-ios ${
                system === v ? "bg-card shadow-thumb font-semibold text-label" : "text-label hover:bg-fill-strong"
              }`}
            >
              {v.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={download}
          className="inline-flex h-12 items-center rounded-full bg-accent px-7 text-callout font-semibold text-on-accent transition-colors duration-micro ease-ios hover:bg-accent/90"
        >
          {kolSets.download}
        </button>
      </div>
      {failed && <p role="alert" className="text-footnote text-danger">{kolSets.downloadError}</p>}
    </div>
  );
}
