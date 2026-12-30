"use client";

import { useSyncExternalStore } from "react";
import type { ModelId } from "./model.ts";
import { setModel } from "./model.ts";
import { cameraModels } from "../app/content.ts";
import { modelOf } from "./bodies.ts";
import { track } from "./stats.ts";

function readCurrentModel(): ModelId {
  if (typeof window === "undefined") return "zve10";
  const stored = localStorage.getItem("camera-model");
  return cameraModels.find((m) => m.id === stored)?.id ?? "zve10";
}

export interface GearBag {
  body: string[];
  lens: string[];
  acc: string[];
}

const STORAGE_KEY = "gear-bag";
const EVENT = "gear-bag";
export const EMPTY_BAG: GearBag = { body: [], lens: [], acc: [] };

export interface GearIds {
  body: Set<string>;
  lens: Set<string>;
  acc: Set<string>;
}

let ids: GearIds | null = null;
let loading: Promise<GearIds> | null = null;

/** Nạp danh mục sản phẩm (data/products.json) để kiểm id. Chỉ gọi khi có túi đồ cần kiểm nên không nằm trong bundle chung. */
export function loadGearIds(): Promise<GearIds> {
  loading ??= import("./gearCatalog.ts").then((m) => {
    ids = m.validIdsByCategory();
    if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
    return ids;
  });
  return loading;
}

/** valid = null khi danh mục chưa nạp: giữ mọi id đúng dạng, id lạ bị bỏ khi danh mục về. */
export function parseGear(raw: string | null, valid: GearIds | null): GearBag {
  try {
    const g = JSON.parse(raw ?? "");
    const bag = { body: [], lens: [], acc: [] } as GearBag;
    const seen = new Set<string>();

    for (const cat of ["body", "lens", "acc"] as const) {
      if (Array.isArray(g?.[cat])) {
        for (const id of g[cat]) {
          if (typeof id === "string" && !seen.has(id) && (!valid || valid[cat].has(id))) {
            seen.add(id);
            bag[cat].push(id);
          }
        }
      }
    }
    return bag;
  } catch {
    return EMPTY_BAG;
  }
}

/** "Máy của bạn" cần đổi sang máy nào khi túi đồ đổi từ before sang bag; null là giữ nguyên.
 * Máy đang chọn còn trong túi thì giữ. Vừa thêm một thân máy thì theo máy đó. Vừa bỏ đúng máy đang chọn thì theo máy còn lại. */
export function pickModel(bag: GearBag, current: ModelId, before: GearBag = EMPTY_BAG): ModelId | null {
  const models = (ids: string[]) => ids.flatMap((id) => modelOf(id) ?? []);
  const own = models(bag.body);
  if (own.includes(current)) return null;
  const added = models(bag.body.filter((id) => !before.body.includes(id)))[0];
  return added ?? (models(before.body).includes(current) ? own[0] ?? null : null);
}

export function toggleGear(
  bag: GearBag,
  cat: keyof GearBag,
  id: string,
): GearBag {
  // Không giới hạn số món: người dùng có bao nhiêu thì thêm bấy nhiêu
  const list = bag[cat];
  return { ...bag, [cat]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] };
}

/** Thêm nhiều món một lần, món đã có thì giữ nguyên. */
export function addGear(bag: GearBag, items: { cat: keyof GearBag; id: string }[]): GearBag {
  return items.reduce((b, { cat, id }) => (b[cat].includes(id) ? b : toggleGear(b, cat, id)), bag);
}

export const hasGear = (bag: GearBag, items: { cat: keyof GearBag; id: string }[]) => items.every(({ cat, id }) => bag[cat].includes(id));

let raw: string | null | undefined;
let rawIds: GearIds | null = null;
let cached = EMPTY_BAG;

function snapshot(): GearBag {
  const r = localStorage.getItem(STORAGE_KEY);
  if (r !== raw || ids !== rawIds) {
    raw = r;
    rawIds = ids;
    cached = parseGear(r, ids);
  }
  return cached;
}

function subscribe(callback: () => void) {
  // Người chưa có túi đồ không tải danh mục sản phẩm.
  if (localStorage.getItem(STORAGE_KEY) != null) void loadGearIds();
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

export function writeGear(bag: GearBag) {
  if (typeof window === "undefined") return;
  const before = parseGear(localStorage.getItem(STORAGE_KEY), null);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
  const newModel = pickModel(bag, readCurrentModel(), before);
  if (newModel) setModel(newModel);
  window.dispatchEvent(new Event(EVENT));
}

/** Người dùng nói "tôi có máy này" (trang sản phẩm, kết quả tư vấn): thêm vào túi đồ và chọn luôn máy đó làm "Máy của bạn". */
export function ownGear(items: { cat: keyof GearBag; id: string }[]) {
  for (const i of items) if (i.cat === "body") track({ e: "own", h: i.id });
  writeGear(addGear(snapshot(), items));
  const model = items.flatMap((i) => (i.cat === "body" ? (modelOf(i.id) ?? []) : []))[0];
  if (model) setModel(model);
}

export function useGear(): GearBag {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY_BAG);
}
