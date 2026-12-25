"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { cameraModels, legacyHashRoutes, MENU_ARTICLE, type ModelId } from "@/app/content";
import { setModel } from "@/lib/model";

/** Link cũ khi hướng dẫn menu còn ở "/": "/?model=a6400" và "/#phoi-sang"… chuyển sang bài menu máy ảnh, "/#tao-preset" sang bài có bộ M1–M4. */
export function LegacyHomeLinks() {
  const router = useRouter();
  useEffect(() => {
    const url = new URL(location.href);
    const m = url.searchParams.get("model");
    const to = legacyHashRoutes[url.hash.slice(1)];
    if (m !== null && cameraModels.some((c) => c.id === m)) setModel(m as ModelId);
    if (to) router.replace(to);
    else if (m !== null) router.replace(MENU_ARTICLE);
  }, [router]);
  return null;
}
