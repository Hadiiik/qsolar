"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  BatteryFull,
  CaretDown,
  CheckCircle,
  Lightning,
  Moon,
  Plug,
  Plus,
  Sun,
  Trash,
} from "@phosphor-icons/react";
import {
  Device,
  DevicePreset,
  calculateEnergy,
  loadCustomPresets,
  mergePresets,
  saveCustomPresets,
  uid,
  CustomPreset,
} from "@/lib/designer";
import {
  Card,
  Field,
  NumberInput,
  PrimaryButton,
  SecondaryButton,
  SectionTitle,
  Segmented,
} from "./primitives";
import type { ReactNode } from "react";

type Lang = "ar" | "en";
interface Props {
  devices: Device[];
  onChange: (d: Device[]) => void;
  onNext: () => void;
  lang: Lang;
}

const LONG_PRESS_MS = 450;

export function DeviceStep({ devices, onChange, onNext, lang }: Props) {
  /* ───── التحديد الجماعي (long-press) ───── */
  const [selectionMode, setSelectionMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);

  /* ───── المكونات المخصصة المحفوظة ───── */
  const [customs, setCustoms] = useState<CustomPreset[]>([]);
  const [showDeviceLibrary, setShowDeviceLibrary] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customPower, setCustomPower] = useState<number>(100);
  const [customHours, setCustomHours] = useState<number>(4);

  /* ───── توست لطيف ───── */
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1800);
  };
  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  /* ───── السكرول إلى منتصف الشاشة (ناعم يدويًا) ───── */
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const customFormRef = useRef<HTMLDivElement | null>(null);

  const smoothScrollTo = (
    el: HTMLElement,
    targetTop: number,
    duration = 320,
  ) => {
    const start = el.scrollTop;
    const delta = targetTop - start;
    if (Math.abs(delta) < 2) return;

    const startTime = performance.now();
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1);
      el.scrollTop = start + delta * easeOutCubic(t);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const scrollToCenter = (el: HTMLElement | null) => {
    if (!el) return;

    // ابحث عن أقرب حاوية تمرير فعلية (داخلية أو خارجية)
    let scroller: HTMLElement | null = el.parentElement;
    while (scroller) {
      const style = getComputedStyle(scroller);
      const canScroll =
        (style.overflowY === "auto" || style.overflowY === "scroll") &&
        scroller.scrollHeight > scroller.clientHeight;
      if (canScroll) break;
      scroller = scroller.parentElement;
    }
    if (!scroller) return;
    const target = scroller;

    // انتظر حتى تستقر الأبعاد بعد فتح البطاقة
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const elRect = el.getBoundingClientRect();
        const scRect = target.getBoundingClientRect();
        const delta = elRect.top - scRect.top;
        const desired =
          target.scrollTop + delta - scRect.height / 2 + elRect.height / 2;
        const clamped = Math.max(
          0,
          Math.min(desired, target.scrollHeight - target.clientHeight),
        );
        smoothScrollTo(target, clamped, 320);
      });
    });
  };

  /* تحميل المخصصة مرة واحدة */
  useEffect(() => setCustoms(loadCustomPresets()), []);

  /* عند فتح/إغلاق بطاقة: سكرول لمنتصف الشاشة */
  useEffect(() => {
    if (expanded) scrollToCenter(cardRefs.current[expanded]);
  }, [expanded]);

  /* عند فتح نموذج المخصص: سكرول له */
  useEffect(() => {
    if (showCustomForm) scrollToCenter(customFormRef.current);
  }, [showCustomForm]);

  const energy = useMemo(() => calculateEnergy(devices), [devices]);
  const presets = useMemo(() => mergePresets(customs), [customs]);

  /* ───── إضافة device من preset ───── */
  const addFromPreset = (p: DevicePreset) => {
    const name = lang === "ar" ? p.name : p.nameEn;
    onChange([
      {
        id: uid(),
        name,
        power: p.power,
        hours: p.defaultHours,
        usageType: p.defaultHours >= 12 ? "night" : "mixed",
        mixedRatio: 50,
      },
      ...devices,
    ]);
    showToast(lang === "ar" ? `تمت اضافة ${name}` : `${name} added`);
  };

  /* ───── إضافة مخصص: يُحفظ في presets + يضاف للقائمة ───── */
  const addCustom = () => {
    const name = customName.trim();
    if (!name || customPower <= 0 || customHours <= 0) return;
    const preset: CustomPreset = {
      id: uid(),
      name,
      power: customPower,
      defaultHours: customHours,
    };
    const next = [preset, ...customs.filter((c) => c.name !== name)];
    setCustoms(next);
    saveCustomPresets(next);

    onChange([
      {
        id: uid(),
        name,
        power: customPower,
        hours: customHours,
        usageType: customHours >= 12 ? "night" : "mixed",
        mixedRatio: 50,
      },
      ...devices,
    ]);

    setCustomName("");
    setCustomPower(100);
    setCustomHours(4);
    setShowCustomForm(false);
    showToast(lang === "ar" ? `تمت اضافة ${name}` : `${name} added`);
  };

  /* ───── حذف مخصص من مكتبة الـ presets ───── */
  const removeCustomPreset = (id: string) => {
    const next = customs.filter((c) => c.id !== id);
    setCustoms(next);
    saveCustomPresets(next);
  };

  /* ───── تحديث device ───── */
  const update = (id: string, patch: Partial<Device>) =>
    onChange(devices.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  const remove = (id: string) => {
    onChange(devices.filter((d) => d.id !== id));
    if (expanded === id) setExpanded(null);
    if (highlighted === id) setHighlighted(null);
    setSelected((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });
  };

  /* ───── حذف الكل ───── */
  const deleteAll = () => {
    onChange([]);
    setExpanded(null);
    setHighlighted(null);
    setSelected(new Set());
    setSelectionMode(false);
  };

  /* ───── حذف المحدد ───── */
  const deleteSelected = () => {
    if (selected.size === 0) return;
    onChange(devices.filter((d) => !selected.has(d.id)));
    if (highlighted && selected.has(highlighted)) setHighlighted(null);
    setSelected(new Set());
    setSelectionMode(false);
    setExpanded(null);
  };

  const toggleSelect = (id: string) => {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const selectAll = () => setSelected(new Set(devices.map((d) => d.id)));

  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelected(new Set());
  };

  return (
    <div className="space-y-4">
      {/* مكتبة الأجهزة */}
      <Card>
        <button
          type="button"
          onClick={() => setShowDeviceLibrary((open) => !open)}
          aria-expanded={showDeviceLibrary}
          className="w-full flex items-center justify-between gap-3 mb-3 text-start touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange rounded-md"
        >
          <div className="min-w-0">
            <SectionTitle
              icon={
                <Lightning
                  size={16}
                  weight="fill"
                  className="text-qsolar-orange"
                />
              }
            >
              {lang === "ar" ? "أضف جهازاً" : "Add Device"}
            </SectionTitle>
          </div>
          <span className="flex items-center gap-2">
            {customs.length > 0 && (
              <span className="text-[10px] text-qsolar-muted">
                {lang === "ar"
                  ? `${customs.length} مخصص`
                  : `${customs.length} custom`}
              </span>
            )}
            <CaretDown
              size={16}
              className={`shrink-0 text-qsolar-muted transition-transform ${
                showDeviceLibrary ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>

        {!showDeviceLibrary && (
          <button
            type="button"
            onClick={() => setShowDeviceLibrary(true)}
            className="w-full flex items-center gap-2 rounded-md border border-qsolar-orange/25 bg-qsolar-orange/10 px-3 py-2.5 text-start touch-manipulation active:scale-[0.99] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange"
          >
            <span className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-qsolar-orange text-qsolar-bg">
              <Plus size={16} weight="bold" />
            </span>
            <span className="flex-1 text-[12px] font-semibold text-qsolar-text">
              {lang === "ar"
                ? "اختر من مكتبة الأجهزة أو أضف جهازاً مخصصاً"
                : "Choose from the device library or add a custom device"}
            </span>
          </button>
        )}

        {showDeviceLibrary && (
          <>
            <InternalScrollArea>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((p) => {
                  const isCustom = customs.some((c) => c.name === p.name);
                  return (
                    <div key={p.nameEn} className="relative">
                      <button
                        type="button"
                        onClick={() => addFromPreset(p)}
                        className="w-full flex flex-col items-start gap-1 p-3 rounded-md bg-qsolar-surface-2 border border-qsolar-border touch-manipulation text-start transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange"
                      >
                        <span className="text-[13px] font-semibold text-qsolar-text pe-8 truncate w-full">
                          {lang === "ar" ? p.name : p.nameEn}
                        </span>
                        <span className="text-[11px] text-qsolar-text-secondary tabular-nums">
                          {p.power} W
                        </span>
                        <span className="absolute top-2 end-2 flex h-6 w-6 items-center justify-center rounded-full bg-qsolar-orange text-qsolar-bg">
                          <Plus size={14} weight="bold" />
                        </span>
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const c = customs.find((x) => x.name === p.name);
                            if (c) removeCustomPreset(c.id);
                          }}
                          aria-label={
                            lang === "ar"
                              ? "حذف من المكتبة"
                              : "Remove from library"
                          }
                          className="absolute -top-1.5 -start-1.5 h-6 w-6 rounded-full bg-qsolar-red text-white flex items-center justify-center shadow-md active:scale-90"
                        >
                          <Trash size={12} weight="fill" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </InternalScrollArea>

            {showCustomForm ? (
              <div
                ref={customFormRef}
                className="mt-3 space-y-2 p-3 rounded-md bg-qsolar-surface-2 border border-qsolar-border"
              >
                <input
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={lang === "ar" ? "اسم الجهاز" : "Device name"}
                  className="w-full h-12 px-3 bg-qsolar-surface border border-qsolar-border-strong rounded-md text-qsolar-text text-[15px] focus:outline-none focus:border-qsolar-orange focus:ring-2 focus:ring-qsolar-orange/30"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Field label={lang === "ar" ? "الاستطاعة (W)" : "Power (W)"}>
                    <NumberInput
                      value={customPower}
                      onCommit={setCustomPower}
                      placeholder="100"
                    />
                  </Field>
                  <Field label={lang === "ar" ? "ساعات/اليوم" : "Hours/Day"}>
                    <NumberInput
                      value={customHours}
                      decimals
                      onCommit={setCustomHours}
                      placeholder="4"
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomForm(false)}
                    className="h-11 rounded-md bg-white/[0.08] text-qsolar-text text-[13px] font-semibold touch-manipulation active:scale-95"
                  >
                    {lang === "ar" ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={addCustom}
                    disabled={
                      !customName.trim() || customPower <= 0 || customHours <= 0
                    }
                    className="h-11 rounded-md bg-qsolar-orange text-qsolar-bg text-[13px] font-bold touch-manipulation active:scale-95 disabled:opacity-40"
                  >
                    {lang === "ar" ? "حفظ وإضافة" : "Save & Add"}
                  </button>
                </div>
              </div>
            ) : (
              <SecondaryButton
                onClick={() => {
                  setShowDeviceLibrary(true);
                  setShowCustomForm(true);
                }}
                className="mt-3"
              >
                <Plus size={16} weight="bold" />{" "}
                {lang === "ar" ? "جهاز مخصص" : "Custom Device"}
              </SecondaryButton>
            )}
          </>
        )}
      </Card>

      {/* قائمة الأجهزة المضافة */}
      <Card>
        <div
          className={`flex items-center mb-3 ${
            selectionMode ? "justify-end" : "justify-between"
          }`}
        >
          {!selectionMode && (
            <SectionTitle
              icon={
                <BatteryFull
                  size={16}
                  weight="fill"
                  className="text-qsolar-orange"
                />
              }
            >
              {lang === "ar"
                ? `الأجهزة المضافة (${devices.length})`
                : `Added Devices (${devices.length})`}
            </SectionTitle>
          )}
          {devices.length > 0 && selectionMode ? (
            <div className="flex items-center gap-1.5 max-w-full">
              <button
                type="button"
                onClick={selectAll}
                className="min-h-11 px-3 rounded-xl border border-qsolar-orange/20 bg-qsolar-orange/10 text-qsolar-orange text-[12px] font-semibold whitespace-nowrap shadow-sm transition-transform touch-manipulation active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange"
              >
                {lang === "ar" ? "تحديد الكل" : "Select all"}
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                disabled={selected.size === 0}
                className="min-h-11 px-3 rounded-xl border border-qsolar-red/20 bg-qsolar-red/10 text-qsolar-red text-[12px] font-semibold whitespace-nowrap shadow-sm transition-transform touch-manipulation active:scale-[0.97] disabled:opacity-40 inline-flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-red"
              >
                <Trash size={12} weight="fill" />
                {lang === "ar" ? "حذف" : "Delete"}
              </button>
              <button
                type="button"
                onClick={exitSelectionMode}
                className="min-h-11 px-3 rounded-xl border border-qsolar-border bg-white/[0.08] text-qsolar-text text-[12px] font-semibold whitespace-nowrap shadow-sm transition-transform touch-manipulation active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange"
              >
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </button>
            </div>
          ) : devices.length > 0 ? (
            <button
              type="button"
              onClick={deleteAll}
              className="h-8 px-2.5 rounded-md bg-qsolar-red/10 text-qsolar-red text-[11px] font-semibold touch-manipulation active:scale-95 inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-red"
            >
              <Trash size={12} weight="fill" />
              {lang === "ar" ? "حذف الكل" : "Clear all"}
            </button>
          ) : null}
        </div>

        {devices.length === 0 ? (
          <p className="text-[13px] text-qsolar-text-secondary text-center py-6">
            {lang === "ar"
              ? "لم تضف أي جهاز بعد — افتح «أضف جهازاً» أعلاه للاختيار"
              : "No devices added yet — open “Add Device” above to choose"}
          </p>
        ) : (
          <InternalScrollArea>
            <ul className="space-y-2">
              {devices.map((d) => {
                const open = expanded === d.id;
                const isSelected = selected.has(d.id);
                return (
                  <li key={d.id}>
                    <DeviceRow
                      device={d}
                      lang={lang}
                      open={open}
                      highlighted={highlighted === d.id}
                      selectionMode={selectionMode}
                      selected={isSelected}
                      onToggleOpen={() => {
                        setHighlighted(d.id);
                        if (selectionMode) {
                          toggleSelect(d.id);
                        } else {
                          setExpanded(open ? null : d.id);
                        }
                      }}
                      onLongPress={() => {
                        setHighlighted(d.id);
                        setSelectionMode(true);
                        setSelected(new Set([d.id]));
                        setExpanded(null);
                      }}
                      cardRef={(el) => (cardRefs.current[d.id] = el)}
                    >
                      <div className="grid grid-cols-2 gap-3">
                        <Field
                          label={lang === "ar" ? "الاستطاعة (W)" : "Power (W)"}
                        >
                          <NumberInput
                            value={d.power}
                            onCommit={(v) => update(d.id, { power: v })}
                          />
                        </Field>
                        <Field
                          label={lang === "ar" ? "ساعات/اليوم" : "Hours/Day"}
                        >
                          <NumberInput
                            value={d.hours}
                            decimals
                            onCommit={(v) => update(d.id, { hours: v })}
                          />
                        </Field>
                      </div>
                      <Field
                        label={lang === "ar" ? "نوع الاستخدام" : "Usage Type"}
                      >
                        <Segmented
                          value={d.usageType}
                          onChange={(v) =>
                            update(d.id, {
                              usageType: v as Device["usageType"],
                            })
                          }
                          options={[
                            {
                              value: "day",
                              label: lang === "ar" ? "نهاري" : "Day",
                            },
                            {
                              value: "night",
                              label: lang === "ar" ? "ليلي" : "Night",
                            },
                            {
                              value: "mixed",
                              label: lang === "ar" ? "مختلط" : "Mixed",
                            },
                          ]}
                        />
                      </Field>
                      {d.usageType === "mixed" && (
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] text-qsolar-text-secondary font-medium">
                              {lang === "ar"
                                ? "النسبة النهارية"
                                : "Daytime Ratio"}
                            </span>
                            <span className="text-[12px] font-bold text-qsolar-text tabular-nums">
                              {d.mixedRatio}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={d.mixedRatio}
                            onChange={(e) =>
                              update(d.id, {
                                mixedRatio: parseInt(e.target.value),
                              })
                            }
                            className="w-full accent-qsolar-orange"
                          />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => remove(d.id)}
                        className="w-full h-11 rounded-md bg-qsolar-red/10 text-qsolar-red font-semibold text-[13px] flex items-center justify-center gap-2 touch-manipulation active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-red"
                      >
                        <Trash size={16} />{" "}
                        {lang === "ar" ? "حذف الجهاز" : "Remove Device"}
                      </button>
                    </DeviceRow>
                  </li>
                );
              })}
            </ul>
          </InternalScrollArea>
        )}
      </Card>

      {/* ملخص الطاقة */}
      <Card>
        <SectionTitle
          icon={<Sun size={16} weight="fill" className="text-qsolar-orange" />}
        >
          {lang === "ar" ? "ملخص الطاقة" : "Energy Summary"}
        </SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          <Stat
            label={lang === "ar" ? "إجمالي" : "Total"}
            value={energy.totalEnergy}
          />
          <Stat
            label={lang === "ar" ? "نهاري" : "Day"}
            value={energy.dayEnergy}
            icon={<Sun size={12} weight="fill" />}
            tone="yellow"
          />
          <Stat
            label={lang === "ar" ? "ليلي" : "Night"}
            value={energy.nightEnergy}
            icon={<Moon size={12} weight="fill" />}
            tone="blue"
          />
        </div>
      </Card>

      <PrimaryButton onClick={onNext} disabled={devices.length === 0}>
        {lang === "ar" ? "التالي: الإعدادات" : "Next: Settings"}
      </PrimaryButton>

      {/* Toast لطيف */}
      {toast && (
        <div className="fixed top-4 inset-x-0 flex justify-center px-4 pointer-events-none z-[1000]">
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-full bg-qsolar-surface-2/95 backdrop-blur-sm border border-qsolar-border-strong px-4 py-2 shadow-lg"
          >
            <CheckCircle
              size={14}
              weight="fill"
              className="text-qsolar-green shrink-0"
            />
            <span className="text-[13px] text-qsolar-text font-medium">
              {toast}
            </span>
          </motion.div>
        </div>
      )}
    </div>
  );
}

/* ───────────── صف الجهاز مع Long-Press ───────────── */
function DeviceRow({
  device,
  lang,
  open,
  highlighted,
  selectionMode,
  selected,
  onToggleOpen,
  onLongPress,
  cardRef,
  children,
}: {
  device: Device;
  lang: Lang;
  open: boolean;
  highlighted: boolean;
  selectionMode: boolean;
  selected: boolean;
  onToggleOpen: () => void;
  onLongPress: () => void;
  cardRef: (el: HTMLDivElement | null) => void;
  children: ReactNode;
}) {
  const timer = useRef<number | null>(null);
  const longPressed = useRef(false);

  const start = () => {
    longPressed.current = false;
    timer.current = window.setTimeout(() => {
      longPressed.current = true;
      onLongPress();
    }, LONG_PRESS_MS);
  };
  const clear = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };
  const handleClick = () => {
    if (longPressed.current) return;
    onToggleOpen();
  };

  // آخر عنصر تم النقر عليه يبقى مميزاً حتى بعد طي البطاقة
  const isActive = open || highlighted || selected;

  return (
    <div
      ref={cardRef}
      className={[
        "relative rounded-md overflow-hidden transition-all duration-200",
        isActive
          ? "bg-qsolar-surface-2 border border-qsolar-orange/40 shadow-md"
          : "bg-qsolar-surface-2 border border-qsolar-border",
      ].join(" ")}
    >
      {/* شريط حالة علوي رفيع (1.5px) — يظهر فقط عند النشاط */}
      {isActive && (
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-qsolar-orange to-transparent"
        />
      )}

      <button
        type="button"
        onClick={handleClick}
        onPointerDown={start}
        onPointerUp={clear}
        onPointerLeave={clear}
        onPointerCancel={clear}
        onContextMenu={(e) => e.preventDefault()}
        className="relative w-full flex items-center justify-between gap-3 p-3 touch-manipulation text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange select-none"
      >
        {selectionMode && (
          <span
            className={`shrink-0 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
              selected
                ? "bg-qsolar-orange border-qsolar-orange text-qsolar-bg"
                : "border-qsolar-border-strong"
            }`}
          >
            {selected && <CheckCircle size={12} weight="fill" />}
          </span>
        )}

        {/* أيقونة الجهاز داخل دائرة — تعطي هوية لكل صف */}
        <span
          className={`shrink-0 flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
            isActive
              ? "bg-qsolar-orange/15 ring-1 ring-qsolar-orange/30 text-qsolar-orange"
              : "bg-white/[0.04] ring-1 ring-white/[0.06] text-qsolar-text-secondary"
          }`}
        >
          <Plug size={16} weight={isActive ? "fill" : "regular"} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-qsolar-text truncate">
            {device.name}
          </p>
          <p className="text-[11px] text-qsolar-text-secondary tabular-nums">
            {device.power}W × {device.hours}h ={" "}
            <span className="text-qsolar-text font-medium">
              {Math.round(device.power * device.hours)}
            </span>{" "}
            Wh
          </p>
        </div>

        {!selectionMode && (
          <CaretDown
            size={16}
            className={`shrink-0 text-qsolar-muted transition-transform duration-200 ${
              open ? "rotate-180 text-qsolar-orange" : ""
            }`}
          />
        )}
      </button>

      {open && !selectionMode && (
        <div className="relative px-3 pb-3 space-y-3 border-t border-qsolar-border/60 pt-3">
          {/* شبكة خفيفة جدًا داخل منطقة الإعدادات — عمق بصري فقط، لا ضوضاء */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="relative">{children}</div>
        </div>
      )}
    </div>
  );
}

function InternalScrollArea({ children }: { children: ReactNode }) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScroll, setCanScroll] = useState(false);
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const update = () => {
      setCanScroll(el.scrollHeight > el.clientHeight + 2);
      setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight <= 8);
    };

    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [children]);

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        data-scroll-area
        className="max-h-[60vh] overflow-y-auto overscroll-y-auto pe-1 [scrollbar-gutter:stable] [&::-webkit-scrollbar]:w-[3px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-qsolar-muted/40"
        style={{
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(148,163,184,0.40) transparent",
          transition: "height 200ms ease-out",
        }}
      >
        {children}
      </div>
      {canScroll && !atBottom && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-qsolar-surface via-qsolar-surface/50 to-transparent" />
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon?: ReactNode;
  tone?: "yellow" | "blue";
}) {
  const toneClass =
    tone === "yellow"
      ? "text-qsolar-yellow"
      : tone === "blue"
        ? "text-qsolar-blue"
        : "text-qsolar-text";
  return (
    <div className="rounded-md bg-qsolar-surface-2 border border-qsolar-border p-3 text-center">
      <div className="flex items-center justify-center gap-1 text-[11px] font-medium text-qsolar-text-secondary">
        {icon}
        {label}
      </div>
      <div className={`mt-1 text-[16px] font-bold tabular-nums ${toneClass}`}>
        {Math.round(value)}
        <span className="text-[10px] font-medium text-qsolar-muted ms-1">
          Wh
        </span>
      </div>
    </div>
  );
}
