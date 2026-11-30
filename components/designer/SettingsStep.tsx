"use client";
import { useRef } from "react";
import { BatteryFull, CaretDown, Sliders, SunDim } from "@phosphor-icons/react";
import { BatteryType, SystemSettings } from "@/lib/designer";
import {
  Card,
  Field,
  NumberInput,
  PrimaryButton,
  SecondaryButton,
  SectionTitle,
  Segmented,
} from "./primitives";

type Lang = "ar" | "en";
interface Props {
  system: SystemSettings;
  onChange: (s: SystemSettings) => void;
  onNext: () => void;
  onBack: () => void;
  lang: Lang;
}

/* ───── سكرول ناعم يدوي (rAF + easeOutCubic) ───── */
function smoothScrollTo(el: HTMLElement, targetTop: number, duration = 320) {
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
}

/* ───── توسيط عنصر داخل أقرب حاوية تمرير ───── */
function scrollToCenter(el: HTMLElement | null) {
  if (!el) return;

  // ابحث عن أقرب حاوية تمرير فعلية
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

  // انتظر استقرار الأبعاد بعد فتح <details>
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
}

export function SettingsStep({
  system,
  onChange,
  onNext,
  onBack,
  lang,
}: Props) {
  const set = <K extends keyof SystemSettings>(k: K, v: SystemSettings[K]) =>
    onChange({ ...system, [k]: v });

  /* مراجع لبطاقات <details> للتمرير إليها */
  const effRef = useRef<HTMLDetailsElement | null>(null);
  const marginsRef = useRef<HTMLDetailsElement | null>(null);

  const handleToggle =
    (ref: React.RefObject<HTMLDetailsElement | null>) =>
    (e: React.SyntheticEvent<HTMLDetailsElement>) => {
      // يفتح فقط: لا نمرر عند الإغلاق
      if (e.currentTarget.open) scrollToCenter(ref.current);
    };

  return (
    <div className="space-y-4">
      {/* ───── الموقع والطقس ───── */}
      <Card>
        <SectionTitle
          icon={
            <SunDim size={16} weight="fill" className="text-qsolar-orange" />
          }
        >
          {lang === "ar" ? "الموقع والطقس" : "Location & Weather"}
        </SectionTitle>
        <div className="space-y-3">
          <Field
            label={lang === "ar" ? "ساعات الذروة الشمسية" : "Peak Sun Hours"}
            hint={
              lang === "ar"
                ? "ساعات الشمس الفعلية القصوى في اليوم"
                : "Effective peak sun hours per day"
            }
          >
            <NumberInput
              value={system.peakSunHours}
              decimals
              onCommit={(v) => set("peakSunHours", v)}
              placeholder="5"
              aria-label={
                lang === "ar" ? "ساعات الذروة الشمسية" : "Peak Sun Hours"
              }
            />
          </Field>
          <Field
            label={lang === "ar" ? "أيام الاستقلالية" : "Autonomy Days"}
            hint={
              lang === "ar"
                ? "عدد الأيام الغائمة المتتالية"
                : "Consecutive cloudy days"
            }
          >
            <Segmented
              value={String(system.autonomyDays ?? 1)}
              onChange={(v) => set("autonomyDays", parseInt(v))}
              options={[
                { value: "1", label: lang === "ar" ? "١ يوم" : "1 day" },
                { value: "2", label: lang === "ar" ? "٢ يوم" : "2 days" },
                { value: "3", label: lang === "ar" ? "٣ أيام" : "3 days" },
                { value: "5", label: lang === "ar" ? "٥ أيام" : "5 days" },
              ]}
            />
          </Field>
        </div>
      </Card>

      {/* ───── نوع البطارية ───── */}
      <Card>
        <SectionTitle
          icon={
            <BatteryFull
              size={16}
              weight="fill"
              className="text-qsolar-orange"
            />
          }
        >
          {lang === "ar" ? "نوع البطارية" : "Battery Type"}
        </SectionTitle>
        <Segmented
          value={system.batteryType}
          onChange={(v) => set("batteryType", v as BatteryType)}
          options={[
            { value: "lithium", label: lang === "ar" ? "ليثيوم" : "Lithium" },
            { value: "lead", label: lang === "ar" ? "رصاصي" : "Lead-Acid" },
          ]}
        />
        <p className="mt-2 text-[11px] text-qsolar-muted leading-relaxed">
          {lang === "ar"
            ? system.batteryType === "lithium"
              ? "عمق التفريغ المسموح: ٨٠٪ — عمر أطول، حجم أصغر"
              : "عمق التفريغ المسموح: ٥٠٪ — أرخص، يحتاج سعة أكبر"
            : system.batteryType === "lithium"
              ? "Allowed depth of discharge: 80% — longer life, smaller size"
              : "Allowed depth of discharge: 50% — cheaper, needs more capacity"}
        </p>
      </Card>

      {/* ───── الكفاءات ───── */}
      <Card>
        <details ref={effRef} onToggle={handleToggle(effRef)} className="group">
          <summary className="list-none cursor-pointer flex items-center justify-between gap-2 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange rounded-md [&::-webkit-details-marker]:hidden">
            <SectionTitle
              icon={
                <Sliders
                  size={16}
                  weight="fill"
                  className="text-qsolar-orange"
                />
              }
            >
              {lang === "ar" ? "الكفاءات" : "Efficiencies"}
            </SectionTitle>
            <CaretDown
              size={16}
              aria-hidden
              className="shrink-0 text-qsolar-muted transition-transform duration-200 group-open:rotate-180 group-open:text-qsolar-orange"
            />
          </summary>
          <div className="space-y-4 mt-4">
            <SliderRow
              label={lang === "ar" ? "كفاءة الشاحن" : "Charger Efficiency"}
              value={system.chargerEfficiency}
              min={0.85}
              max={0.99}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => set("chargerEfficiency", v)}
            />
            <SliderRow
              label={lang === "ar" ? "كفاءة الانفرتر" : "Inverter Efficiency"}
              value={system.inverterEfficiency}
              min={0.85}
              max={0.97}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => set("inverterEfficiency", v)}
            />
            <SliderRow
              label={lang === "ar" ? "كفاءة البطارية" : "Battery Efficiency"}
              value={system.batteryEfficiency}
              min={0.75}
              max={0.95}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => set("batteryEfficiency", v)}
            />
          </div>
        </details>
      </Card>

      {/* ───── الهوامش والمعاملات ───── */}
      <Card>
        <details
          ref={marginsRef}
          onToggle={handleToggle(marginsRef)}
          className="group"
        >
          <summary className="list-none cursor-pointer flex items-center justify-between gap-2 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange rounded-md [&::-webkit-details-marker]:hidden">
            <SectionTitle
              icon={
                <Sliders
                  size={16}
                  weight="fill"
                  className="text-qsolar-orange"
                />
              }
            >
              {lang === "ar" ? "الهوامش والمعاملات" : "Margins & Factors"}
            </SectionTitle>
            <CaretDown
              size={16}
              aria-hidden
              className="shrink-0 text-qsolar-muted transition-transform duration-200 group-open:rotate-180 group-open:text-qsolar-orange"
            />
          </summary>
          <div className="space-y-4 mt-4">
            <SliderRow
              label={lang === "ar" ? "هامش أمان الانفرتر" : "Inverter Margin"}
              value={system.inverterMargin}
              min={0.1}
              max={0.5}
              step={0.05}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => set("inverterMargin", v)}
            />
            <SliderRow
              label={lang === "ar" ? "معامل الفقد" : "Loss Factor"}
              value={system.lossFactor}
              min={1.1}
              max={1.5}
              step={0.01}
              format={(v) => v.toFixed(2)}
              onChange={(v) => set("lossFactor", v)}
            />
          </div>
        </details>
      </Card>

      <div className="flex gap-2">
        <SecondaryButton onClick={onBack} className="flex-1">
          {lang === "ar" ? "السابق" : "Back"}
        </SecondaryButton>
        <PrimaryButton onClick={onNext} className="flex-[2]">
          {lang === "ar" ? "التالي: المكونات" : "Next: Components"}
        </PrimaryButton>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label
          htmlFor={`slider-${label}`}
          className="text-[11px] text-qsolar-text-secondary font-medium"
        >
          {label}
        </label>
        <span className="text-[13px] font-bold text-qsolar-text tabular-nums">
          {format(value)}
        </span>
      </div>
      <div className="py-2 -my-2">
        <input
          id={`slider-${label}`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          aria-label={label}
          className="w-full h-2 rounded-full accent-qsolar-orange cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg"
        />
      </div>
    </div>
  );
}
