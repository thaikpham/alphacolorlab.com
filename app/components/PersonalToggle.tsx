"use client";

import { personal as T } from "@/app/content";
import { setPersonal, usePersonal, type Personal } from "@/lib/usePersonal";
import { InfoTip } from "./InfoTip";
import { Segmented } from "./Segmented";

/** Segmented "Của tôi / Tất cả": bật tắt lọc nội dung theo túi đồ. Chỉ hiện khi có gì để lọc (túi có món, đã từng bật). */
export function PersonalToggle({ state }: { state: Personal }) {
  if (!state.available) return null;
  return (
    <Segmented
      mode="radio"
      label={T.label}
      options={[
        { value: "mine", label: T.mine },
        { value: "all", label: T.all },
      ]}
      value={state.on ? "mine" : "all"}
      onChange={(v) => setPersonal(v === "mine")}
      optionClass="h-11 px-4 text-footnote"
    />
  );
}

/** Hàng đặt ở đầu một danh sách: segmented "Của tôi / Tất cả" kèm nút "i" giải thích. Không có gì để lọc thì không hiện. */
export function PersonalBar({ state }: { state: Personal }) {
  if (!state.available) return null;
  return (
    <div className="flex items-center gap-1">
      <PersonalToggle state={state} />
      <InfoTip entry={T.tip} />
    </div>
  );
}

/** Hàng "Nội dung hiển thị" trong menu cài đặt (SettingsButton), cùng kiểu hàng Danh sách/Lưới: nhãn bên trái, hai núm chữ bên phải.
 * Hiện khi túi đồ có món, kể cả khi chưa từng bật: đây là nơi bật cá nhân hóa mà không cần quay lại landing. Bấm núm không đóng menu. */
export function PersonalMenuRow({ preview = false }: { preview?: boolean }) {
  const state = usePersonal(preview);
  if (!state.hasGear) return null;
  return (
    <div className="flex min-h-11 items-center gap-3 px-3">
      <span className="flex-1 text-subhead font-semibold text-label">{T.short}</span>
      <Segmented
        label={T.label}
        options={[
          { value: "mine", label: T.mine },
          { value: "all", label: T.all },
        ]}
        value={state.wanted ? "mine" : "all"}
        onChange={(v) => setPersonal(v === "mine")}
        optionClass="h-9 px-3 text-footnote after:absolute after:inset-x-0 after:-inset-y-1"
      />
    </div>
  );
}
