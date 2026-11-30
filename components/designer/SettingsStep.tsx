"use client";
import { BatteryFull, Sliders, SunDim } from "@phosphor-icons/react";
import { BatteryType, SystemSettings } from "@/lib/designer";
import {
  Card,
  Field,
  Input,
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

export function SettingsStep({
  system,
  onChange,
  onNext,
  onBack,
  lang,
}: Props) {
  const set = <K extends keyof SystemSettings>(k: K, v: SystemSettings[K]) =>
    onChange({ ...system, [k]: v });

  return (
    <div className="space-y-4">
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
            <Input
              type="number"
              inputMode="decimal"
              step="0.5"
              value={system.peakSunHours}
              onChange={(e) =>
                set("peakSunHours", parseFloat(e.target.value) || 0)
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
              value={String(system.autonomyDays)}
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
      </Card>

      <Card>
        <SectionTitle
          icon={
            <Sliders size={16} weight="fill" className="text-qsolar-orange" />
          }
        >
          {lang === "ar" ? "الإعدادات المتقدمة" : "Advanced Settings"}
        </SectionTitle>
        <div className="space-y-4">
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
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[12px] text-qsolar-text-secondary font-medium">
          {label}
        </span>
        <span className="text-[12px] font-bold text-qsolar-text tabular-nums">
          {format(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-qsolar-orange"
      />
    </div>
  );
}
    