// Giá trị mặc định của ZV-E10 đọc từ file nền public/dat/zve10-base-{pal,ntsc}.dat. Chỉ dùng ở server (app/admin/page.tsx) vì đọc file bằng fs.
import fs from "fs";
import path from "path";
import { decodeDat } from "./dat.ts";
import { toSlotSettings } from "../datImport.ts";
import type { SlotDraft } from "../presetSets.ts";

export type BaseDefaults = { pal: SlotDraft; ntsc: SlotDraft };

// Đặt tên như file trên máy để toSlotSettings nhận ra hệ PAL/NTSC
function readBase(file: string, name: string): SlotDraft {
  const decoded = decodeDat(fs.readFileSync(path.join(process.cwd(), "public", "dat", file)));
  decoded.name = name;
  return toSlotSettings(decoded).settings;
}

// "use cache": file nền là tài sản tĩnh; decodeDat đọc giờ hiện tại nên không chạy thẳng lúc prerender được (cacheComponents).
export async function loadBaseDefaults(): Promise<BaseDefaults> {
  "use cache";
  return {
    pal: readBase("zve10-base-pal.dat", "CAMPR01P.DAT"),
    ntsc: readBase("zve10-base-ntsc.dat", "CAMPR01N.DAT"),
  };
}
