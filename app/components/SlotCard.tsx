import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { InfoTip } from "./InfoTip";
import { glossary, sections, getStepCount, ppBanksUI, presetConsole, keepCopy, valueLabels, apertureLabel } from "../content";
import { PpForm } from "./PpForm";
import presets from "@/lib/zve10/presets";
import { APERTURES, SHUTTERS, ISOS, FOCUS_AREAS, METERING_MODES, FACE_PRIORITY, SOFT_SKIN, AUTO_REVIEW, FLASH_MODES, EXP_COMP_SETS, AWB_PRIORITIES, PRE_AF, STEADY_SHOT, E_FRONT_CURTAIN, LIVE_VIEW } from "@/lib/zve10/dat";
import { type SlotDraft } from "@/lib/presetSets";
import { keepLabel, mapLabel, type BaseSide, type KeepCopy } from "@/lib/keepLabel";
import type { BaseDefaults } from "@/lib/zve10/baseDefaults";
import { addBank, bankEntries, editBank, freeBankNumbers, removeBank } from "@/lib/ppBanks";

type Term = ComponentProps<typeof InfoTip>["entry"];
type GroupId = (typeof presetConsole.groups)[number]["id"];

const SELECT = "w-full h-11 rounded-control border border-separator bg-card px-3 text-callout text-label";
const GRID = "grid gap-x-4 gap-y-5 sm:grid-cols-2 items-start";
const DASH_GRID = "grid gap-x-4 gap-y-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 items-start";

function Field({ id, label, term, children }: { id?: string; label: string; term?: Term; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5">
        <label htmlFor={id} className="text-footnote font-medium text-secondary">
          {label}
        </label>
        {term && <InfoTip entry={term} />}
      </div>
      {children}
    </div>
  );
}

/**
 * Bốn nhóm cài đặt của một ô. dashboard: mọi nhóm mở sẵn cạnh nhau (không tab), bank PP2–PP10 sửa được, hướng dẫn nằm trong khung đóng (implies full).
 */
export function SlotCard({
  settings,
  onChange,
  full: fullProp,
  dashboard,
  baseDefaults,
}: {
  settings: SlotDraft;
  onChange: (settings: SlotDraft) => void;
  full?: boolean;
  dashboard?: boolean;
  baseDefaults?: BaseDefaults;
}) {
  const full = Boolean(fullProp || dashboard);
  const uid = useId();
  const [showPpForm, setShowPpForm] = useState(false);
  const [group, setGroup] = useState<GroupId>("exposure");
  const [addK, setAddK] = useState<number | null>(null);
  const [addRecipe, setAddRecipe] = useState<string>("");
  const grid = dashboard ? DASH_GRID : GRID;
  const span = dashboard ? "sm:col-span-2 xl:col-span-4" : "sm:col-span-2";
  // Mọi nhãn Giữ trong ô đi qua đây: nhãn Mặc định lấy từ file nền PAL/NTSC, không phải giá trị đang có trên máy
  const keepText = (pick: (d: SlotDraft) => BaseSide, label: (value: string) => string, copy: KeepCopy = keepCopy.value) =>
    keepLabel(baseDefaults && { pal: pick(baseDefaults.pal), ntsc: pick(baseDefaults.ntsc) }, label, copy);

  const presetsByGroup = presets.reduce(
    (acc, p) => {
      if (p.blocked) return acc; // skip blocked recipes
      if (!acc[p.group]) acc[p.group] = [];
      acc[p.group].push(p);
      return acc;
    },
    {} as Record<string, typeof presets>
  );

  const selectedPreset = presets.find((p) => p.id === settings.recipeId);
  // Form thêm bank: số đầu tiên còn trống và công thức đầu tiên không bị chặn (đúng thứ tự hiện trong select)
  const freeBanks = freeBankNumbers(settings);
  const bankNumber = addK !== null && freeBanks.includes(addK) ? addK : freeBanks[0];
  const bankRecipe = addRecipe || presets.find((p) => !p.blocked)?.id || "";

  const handlePresetChange = (recipeId: string) => {
    if (recipeId === "custom") {
      setShowPpForm(true);
    } else if (recipeId === "keep") {
      onChange({ ...settings, pp: "keep", wb: "keep", recipeId: undefined, ppOn: undefined });
    } else if (recipeId === "off") {
      onChange({ ...settings, ppOn: false, pp: "keep", recipeId: "off" });
    } else {
      const preset = presets.find((p) => p.id === recipeId);
      if (preset) {
        onChange({
          ...settings,
          recipeId,
          pp: preset.pp,
          wb: {
            mode: preset.wb.mode as "awb" | "ctemp",
            kelvin: preset.wb.kelvin,
            ab: preset.wb.ab,
            gm: preset.wb.gm,
            priority: preset.wb.priority,
          },
          ppOn: undefined,
        });
      }
    }
  };

  const recipeSelect = (
    <div className="sm:col-span-2">
      <Field id={`${uid}-recipe`} label="Công thức màu">
        <select
          id={`${uid}-recipe`}
          value={settings.recipeId ?? (settings.ppOn === false ? "off" : "keep")}
          onChange={(e) => handlePresetChange(e.target.value)}
          className={SELECT}
        >
          <option value="keep">{keepText((d) => (d.ppOn === undefined ? undefined : d.ppOn ? "on" : "off"), mapLabel(valueLabels.ppOn))}</option>
          <option value="off">{valueLabels.ppOn.off}</option>
          {Object.entries(presetsByGroup).map(([group, groupPresets]) => (
            <optgroup key={group} label={group}>
              {groupPresets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          ))}
          {settings.recipeId === "custom" && <option value="custom">Tùy chỉnh</option>}
          <option value="custom">Tùy chỉnh…</option>
        </select>
        {selectedPreset && <div className="text-secondary text-footnote mt-2">{selectedPreset.description_vi}</div>}
      </Field>
    </div>
  );

  const panels: Record<GroupId, ReactNode> = {
    exposure: (
      <div className={grid}>
        <Field label="Chế độ chụp" term={glossary.shootMode}>
          <div className="flex gap-1 rounded-control bg-fill p-1">
            {(["keep", "P", "A", "S", "M"] as const).map((val) => {
              const isSelected = (settings.mode || "keep") === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChange({ ...settings, mode: val })}
                  aria-pressed={isSelected}
                  className={`${val === "keep" ? "flex-none whitespace-nowrap px-3" : "flex-1"} h-11 rounded-badge text-subhead font-medium transition duration-micro ease-ios ${
                    isSelected ? "bg-card shadow-thumb font-semibold text-label" : "text-label hover:bg-fill-strong"
                  }`}
                >
                  {val === "keep" ? keepText((d) => d.mode, (v) => v, keepCopy.mode) : val}
                </button>
              );
            })}
          </div>
        </Field>

        <Field id={`${uid}-ap`} label="Khẩu độ" term={glossary.aperture}>
          <select
            id={`${uid}-ap`}
            value={settings.aperture === undefined || settings.aperture === "keep" ? "keep" : (settings.aperture as string)}
            onChange={(e) => onChange({ ...settings, aperture: e.target.value })}
            className={`${SELECT} tabular-nums`}
          >
            <option value="keep">{keepText((d) => d.aperture, apertureLabel)}</option>
            {APERTURES.map((a) => (
              <option key={a} value={a}>
                {apertureLabel(String(a))}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-ss`} label="Tốc độ màn trập" term={glossary.shutter}>
          <select
            id={`${uid}-ss`}
            value={settings.shutter === undefined || settings.shutter === "keep" ? "keep" : (settings.shutter as string)}
            onChange={(e) => onChange({ ...settings, shutter: e.target.value as any })}
            className={`${SELECT} tabular-nums`}
          >
            <option value="keep">{keepText((d) => d.shutter, (v) => v)}</option>
            {SHUTTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-iso`} label="ISO" term={glossary.iso}>
          <select
            id={`${uid}-iso`}
            value={settings.iso === undefined || settings.iso === "keep" ? "keep" : (settings.iso as string)}
            onChange={(e) => onChange({ ...settings, iso: e.target.value as any })}
            className={`${SELECT} tabular-nums`}
          >
            <option value="keep">{keepText((d) => d.iso, mapLabel(valueLabels.iso))}</option>
            <option value="auto">{valueLabels.iso.auto}</option>
            {ISOS.slice(1).map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-metering`} label="Chế độ đo sáng" term={glossary.metering}>
          <select
            id={`${uid}-metering`}
            value={settings.metering || "keep"}
            onChange={(e) => onChange({ ...settings, metering: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.metering, mapLabel(valueLabels.metering))}</option>
            {METERING_MODES.map((m) => (
              <option key={m} value={m}>
                {valueLabels.metering[m]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-exp`} label="Cài đặt bù sáng" term={glossary.expCompSet}>
          <select
            id={`${uid}-exp`}
            value={settings.expCompSet || "keep"}
            onChange={(e) => onChange({ ...settings, expCompSet: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.expCompSet, mapLabel(valueLabels.expCompSet))}</option>
            {EXP_COMP_SETS.map((e) => (
              <option key={e} value={e}>
                {valueLabels.expCompSet[e]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-flash`} label="Chế độ flash" term={glossary.flashMode}>
          <select
            id={`${uid}-flash`}
            value={settings.flashMode || "keep"}
            onChange={(e) => onChange({ ...settings, flashMode: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.flashMode, mapLabel(valueLabels.flashMode))}</option>
            {FLASH_MODES.map((m) => (
              <option key={m} value={m}>
                {valueLabels.flashMode[m]}
              </option>
            ))}
          </select>
        </Field>
      </div>
    ),

    focus: (
      <div className={grid}>
        <Field id={`${uid}-focus`} label="Chế độ lấy nét" term={glossary.focus}>
          <select
            id={`${uid}-focus`}
            value={settings.focus || "keep"}
            onChange={(e) => onChange({ ...settings, focus: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.focus, (v) => v)}</option>
            <option value="AF-C">AF-C</option>
            <option value="AF-S">AF-S</option>
            <option value="MF">MF</option>
          </select>
        </Field>

        <Field id={`${uid}-fa`} label="Vùng lấy nét" term={glossary.focusArea}>
          <select
            id={`${uid}-fa`}
            value={settings.focusArea || "keep"}
            onChange={(e) => {
              const val = e.target.value as any;
              // Auto-set focus to AF-C if tracking is selected and focus is not AF-C
              if (val.startsWith("tracking-") && settings.focus !== "AF-C") {
                onChange({ ...settings, focusArea: val, focus: "AF-C" });
              } else {
                onChange({ ...settings, focusArea: val });
              }
            }}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.focusArea, mapLabel(valueLabels.focusArea))}</option>
            {FOCUS_AREAS.map((a) => (
              <option key={a} value={a}>
                {valueLabels.focusArea[a]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-fp`} label="Ưu tiên mặt (đa điểm)" term={glossary.facePriority}>
          <select
            id={`${uid}-fp`}
            value={settings.facePriority || "keep"}
            onChange={(e) => onChange({ ...settings, facePriority: e.target.value as any })}
            disabled={settings.metering === "center"}
            className={`${SELECT} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <option value="keep">{keepText((d) => d.facePriority, mapLabel(valueLabels.facePriority))}</option>
            {FACE_PRIORITY.map((f) => (
              <option key={f} value={f}>
                {valueLabels.facePriority[f]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-pre`} label="Pre-AF" term={glossary.preAF}>
          <select
            id={`${uid}-pre`}
            value={settings.preAF || "keep"}
            onChange={(e) => onChange({ ...settings, preAF: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.preAF, mapLabel(valueLabels.preAF))}</option>
            {PRE_AF.map((s) => (
              <option key={s} value={s}>
                {valueLabels.preAF[s]}
              </option>
            ))}
          </select>
        </Field>
      </div>
    ),

    color: (
      <div className={grid}>
        {recipeSelect}

        {settings.ppOn === false ? (
          <div className="sm:col-span-2 text-footnote text-secondary">Máy dùng màu mặc định, không bật PP.</div>
        ) : full && (settings.pp === undefined || settings.pp === "keep") ? (
          <div className="sm:col-span-2 text-footnote text-secondary">Chọn công thức màu để chỉnh từng thông số Picture Profile.</div>
        ) : (
          (full || showPpForm) && (
            <div className={span}>
              <PpForm
                initialPreset={full ? { pp: settings.pp } : selectedPreset}
                onApply={(pp) => {
                  onChange({ ...settings, pp, recipeId: "custom" });
                  if (!full) setShowPpForm(false);
                }}
                onClose={() => setShowPpForm(false)}
                live={full}
                dashboard={dashboard}
              />
            </div>
          )
        )}

        {/* PP2–PP10 banks, bảng dashboard: sửa được từng bank */}
        {dashboard && (
          <div className={`${span} space-y-3 border-t border-separator pt-4`}>
            <div className="text-footnote text-secondary">{ppBanksUI.note}</div>
            {bankEntries(settings).length === 0 && <div className="text-footnote text-secondary">{ppBanksUI.empty}</div>}
            {bankEntries(settings).map(({ k, pp, recipeId }) => (
              <details key={k} className="rounded-control bg-fill">
                <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 text-subhead text-label">
                  <span>{ppBanksUI.bankLabel(k, recipeId ? presets.find((p) => p.id === recipeId)?.name || "—" : ppBanksUI.customName)}</span>
                  <span className="text-footnote text-secondary">{ppBanksUI.edit}</span>
                </summary>
                <div className="space-y-3 px-3 pb-3">
                  <PpForm initialPreset={{ pp }} live dashboard onApply={(next) => onChange(editBank(settings, k, next))} />
                  <button
                    type="button"
                    onClick={() => onChange(removeBank(settings, k))}
                    className="h-11 rounded-full bg-card px-5 text-subhead font-semibold text-danger transition duration-micro ease-ios hover:bg-fill-strong"
                  >
                    {ppBanksUI.removeBank(k)}
                  </button>
                </div>
              </details>
            ))}
            {freeBanks.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
                <Field id={`${uid}-bk`} label={ppBanksUI.addNumber}>
                  <select id={`${uid}-bk`} value={bankNumber} onChange={(e) => setAddK(Number(e.target.value))} className={SELECT}>
                    {freeBanks.map((n) => (
                      <option key={n} value={n}>
                        PP{n}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id={`${uid}-br`} label={ppBanksUI.addRecipe}>
                  <select id={`${uid}-br`} value={bankRecipe} onChange={(e) => setAddRecipe(e.target.value)} className={SELECT}>
                    {Object.entries(presetsByGroup).map(([group, groupPresets]) => (
                      <optgroup key={group} label={group}>
                        {groupPresets.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </Field>
                <button
                  type="button"
                  onClick={() => {
                    const recipe = presets.find((p) => p.id === bankRecipe);
                    if (!recipe || bankNumber === undefined) return;
                    onChange(addBank(settings, bankNumber, recipe.pp, recipe.id));
                    setAddK(null);
                  }}
                  disabled={!bankRecipe || bankNumber === undefined}
                  className="h-11 justify-self-start rounded-full bg-fill px-5 text-subhead font-semibold text-label transition duration-micro ease-ios hover:bg-fill-strong disabled:opacity-40"
                >
                  {ppBanksUI.add}
                </button>
              </div>
            )}
          </div>
        )}

        {/* PP2–PP10 banks */}
        {!dashboard && settings.ppBanks && Object.keys(settings.ppBanks).length > 0 && (
          <div className="sm:col-span-2 space-y-2 border-t border-separator pt-4">
            <div className="text-footnote text-secondary mb-2">{ppBanksUI.note}</div>
            {Object.entries(settings.ppBanks).map(([kStr]) => {
              const k = Number(kStr);
              const bankId = settings.bankIds?.[k];
              const preset = bankId ? presets.find((p) => p.id === bankId) : null;
              const recipeName = preset?.name || "—";
              return (
                <div key={k} className="flex items-center justify-between gap-3 py-2">
                  <div className="text-footnote text-label">{ppBanksUI.bankLabel(k, recipeName)}</div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...settings,
                        ppBanks: Object.fromEntries(Object.entries(settings.ppBanks || {}).filter(([bk]) => Number(bk) !== k)),
                        bankIds: Object.fromEntries(Object.entries(settings.bankIds || {}).filter(([bk]) => Number(bk) !== k)),
                      })
                    }
                    aria-label={ppBanksUI.removeBank(k)}
                    className="relative h-9 px-2.5 rounded-full bg-danger-fill/10 text-danger text-footnote font-semibold transition duration-micro ease-ios hover:bg-danger-fill/15 after:absolute after:inset-x-0 after:-inset-y-1"
                  >
                    {ppBanksUI.removeBank(k)}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <Field id={`${uid}-wb`} label="Cân bằng trắng">
          <select
            id={`${uid}-wb`}
            value={settings.wb === "keep" ? "keep" : typeof settings.wb === "object" ? (settings.wb as any).mode : "keep"}
            onChange={(e) => {
              if (e.target.value === "keep") {
                onChange({ ...settings, wb: "keep" });
              } else if (e.target.value === "awb") {
                onChange({ ...settings, wb: { mode: "awb" as const, priority: "standard", ab: 0, gm: 0 } });
              } else {
                onChange({ ...settings, wb: { mode: "ctemp" as const, kelvin: 5500, ab: 0, gm: 0 } });
              }
            }}
            className={SELECT}
          >
            <option value="keep">
              {keepText(
                (d) => (typeof d.wb !== "object" ? undefined : d.wb.mode === "ctemp" && d.wb.kelvin ? `${d.wb.kelvin}K` : d.wb.mode),
                mapLabel(valueLabels.wbMode),
              )}
            </option>
            <option value="awb">{valueLabels.wbMode.awb}</option>
            <option value="ctemp">{valueLabels.wbMode.ctemp}</option>
          </select>

          {settings.wb && settings.wb !== "keep" && typeof settings.wb === "object" && (
            <div className="space-y-2 mt-2">
              {(settings.wb as any).mode === "ctemp" && (
                <div>
                  <label className="text-secondary text-footnote">K: {(settings.wb as any).kelvin}</label>
                  <input
                    type="range"
                    min={2500}
                    max={9900}
                    step={100}
                    value={(settings.wb as any).kelvin || 5500}
                    onChange={(e) => {
                      const wb = settings.wb as any;
                      onChange({ ...settings, wb: { ...wb, kelvin: parseInt(e.target.value) } });
                    }}
                    className="h-11 w-full"
                  />
                </div>
              )}

              {(settings.wb as any).ab !== undefined && (
                <div>
                  <label className="text-secondary text-footnote">A–B: {(settings.wb as any).ab}</label>
                  <input
                    type="range"
                    min={-7}
                    max={7}
                    step={0.5}
                    value={(settings.wb as any).ab || 0}
                    onChange={(e) => {
                      const wb = settings.wb as any;
                      onChange({ ...settings, wb: { ...wb, ab: parseFloat(e.target.value) } });
                    }}
                    className="h-11 w-full"
                  />
                </div>
              )}

              {(settings.wb as any).gm !== undefined && (
                <div>
                  <label className="text-secondary text-footnote">G–M: {(settings.wb as any).gm}</label>
                  <input
                    type="range"
                    min={-7}
                    max={7}
                    step={0.25}
                    value={(settings.wb as any).gm || 0}
                    onChange={(e) => {
                      const wb = settings.wb as any;
                      onChange({ ...settings, wb: { ...wb, gm: parseFloat(e.target.value) } });
                    }}
                    className="h-11 w-full"
                  />
                </div>
              )}
              <div className="text-secondary text-footnote">A/B: dương về Amber, âm về Blue. G/M: dương về Magenta, âm về Green.</div>
            </div>
          )}
        </Field>

        <Field id={`${uid}-awbp`} label="Ưu tiên trong AWB" term={glossary.awbPriority}>
          <select
            id={`${uid}-awbp`}
            value={settings.awbPriority || "keep"}
            onChange={(e) => onChange({ ...settings, awbPriority: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.awbPriority, mapLabel(valueLabels.awbPriority))}</option>
            {AWB_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {valueLabels.awbPriority[p]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-skin`} label="Làm mịn da" term={glossary.softSkin}>
          <select
            id={`${uid}-skin`}
            value={settings.softSkin || "keep"}
            onChange={(e) => onChange({ ...settings, softSkin: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.softSkin, mapLabel(valueLabels.softSkin))}</option>
            {SOFT_SKIN.map((s) => (
              <option key={s} value={s}>
                {valueLabels.softSkin[s]}
              </option>
            ))}
          </select>
        </Field>
      </div>
    ),

    camera: (
      <div className={grid}>
        <Field id={`${uid}-review`} label="Tự động xem lại" term={glossary.autoReview}>
          <select
            id={`${uid}-review`}
            value={settings.autoReview || "keep"}
            onChange={(e) => onChange({ ...settings, autoReview: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.autoReview, mapLabel(valueLabels.autoReview))}</option>
            {AUTO_REVIEW.map((a) => (
              <option key={a} value={a}>
                {valueLabels.autoReview[a]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-steady`} label="SteadyShot" term={glossary.steadyShot}>
          <select
            id={`${uid}-steady`}
            value={settings.steadyShot || "keep"}
            onChange={(e) => onChange({ ...settings, steadyShot: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.steadyShot, mapLabel(valueLabels.steadyShot))}</option>
            {STEADY_SHOT.map((s) => (
              <option key={s} value={s}>
                {valueLabels.steadyShot[s]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-curtain`} label="Màn trập trước điện tử" term={glossary.eFrontCurtain}>
          <select
            id={`${uid}-curtain`}
            value={settings.eFrontCurtain || "keep"}
            onChange={(e) => onChange({ ...settings, eFrontCurtain: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.eFrontCurtain, mapLabel(valueLabels.eFrontCurtain))}</option>
            {E_FRONT_CURTAIN.map((s) => (
              <option key={s} value={s}>
                {valueLabels.eFrontCurtain[s]}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${uid}-liveview`} label="Hiển thị Live View" term={glossary.liveViewDisplay}>
          <select
            id={`${uid}-liveview`}
            value={settings.liveView || "keep"}
            onChange={(e) => onChange({ ...settings, liveView: e.target.value as any })}
            className={SELECT}
          >
            <option value="keep">{keepText((d) => d.liveView, mapLabel(valueLabels.liveView))}</option>
            {LIVE_VIEW.map((l) => (
              <option key={l} value={l}>
                {valueLabels.liveView[l]}
              </option>
            ))}
          </select>
        </Field>
      </div>
    ),
  };

  const stepRows = (
    <div className="divide-y divide-separator border-y border-separator">
      {sections.flatMap((section) =>
        section.steps.filter((step) => step.memory !== "ready").map((step) => (
          <div key={step.n} className="py-3 flex items-start justify-between gap-4">
            <div>
              <div className="text-subhead text-label">{step.title}</div>
              <div className="text-footnote text-secondary">{step.en}</div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-footnote text-label mb-1">{step.value}</div>
              <span className="text-footnote text-secondary bg-fill rounded-badge px-2 py-1 inline-block whitespace-nowrap">
                {step.memory === "absent" ? "ZV-E10 không có" : step.memory === "notStored" ? "Cài tay, không lưu vào ô nhớ" : "Chờ xác nhận từ máy"}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      {dashboard ? (
        // Bốn nhóm mở cạnh nhau, không tab: mọi thông số thấy được cùng lúc
        presetConsole.groups.map((g) => (
          <section key={g.id} aria-labelledby={`${uid}-g-${g.id}`} className="space-y-4 border-t border-separator pt-5">
            <h4 id={`${uid}-g-${g.id}`} className="text-subhead font-semibold text-label">
              {g.label}
            </h4>
            {panels[g.id]}
          </section>
        ))
      ) : (
        <>
          <div role="group" aria-label={presetConsole.slotEditor} className="flex gap-1 rounded-control bg-fill p-1">
            {presetConsole.groups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroup(g.id)}
                aria-pressed={group === g.id}
                className={`flex-1 h-11 rounded-badge text-subhead font-medium transition duration-micro ease-ios ${
                  group === g.id ? "bg-card shadow-thumb font-semibold text-label" : "text-label hover:bg-fill-strong"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          {/* Mỗi nhóm giữ DOM khi chuyển tab để PpForm không mất chỉnh sửa dở */}
          {presetConsole.groups.map((g) => (
            <div key={g.id} hidden={group !== g.id}>
              {panels[g.id]}
            </div>
          ))}
        </>
      )}

      {/* Quick Apply */}
      <button
        type="button"
        onClick={() =>
          onChange({
            ...settings,
            mode: "A",
            iso: "auto",
            focus: "AF-C",
            focusArea: "tracking-zone",
            metering: "multi",
            facePriority: "on",
            softSkin: "mid",
            autoReview: "off",
            flashMode: "rear-sync",
            expCompSet: "ambient-flash",
            awbPriority: "white",
            preAF: "on",
            steadyShot: "off",
            eFrontCurtain: "on",
            liveView: "setting-effect-on",
            wb: { mode: "awb", priority: "standard", ab: 0, gm: 0 },
          })
        }
        className="h-11 w-full rounded-control bg-fill px-4 text-subhead font-semibold text-label"
      >
        Áp dụng theo {getStepCount("zve10")} bước
      </button>

      {/* Các mục khác trong hướng dẫn (full mode only) */}
      {full && !dashboard && <div>{stepRows}</div>}
      {dashboard && (
        <details className="rounded-control bg-fill px-4">
          <summary className="min-h-11 cursor-pointer py-3 text-subhead font-semibold text-label">{presetConsole.notStoredTitle}</summary>
          <div className="mt-3 pb-3">{stepRows}</div>
        </details>
      )}
    </div>
  );
}
