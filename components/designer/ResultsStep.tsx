"use client";
import { useState } from "react";
import {
  Calculator,
  CaretDown,
  ChartLine,
  FloppyDisk,
  PencilSimple,
  Warning,
} from "@phosphor-icons/react";
import {
  ComponentSettings,
  DesignResult,
  SystemSettings,
} from "@/lib/designer";
import {
  Card,
  PrimaryButton,
  SecondaryButton,
  SectionTitle,
} from "./primitives";

type Lang = "ar" | "en";
interface Props {
  result: DesignResult | null;
  components: ComponentSettings;
  system: SystemSettings;
  onEdit: () => void;
  onSave: () => void;
  lang: Lang;
}

export function ResultsStep({
  result,
  components,
  system,
  onEdit,
  onSave,
  lang,
}: Props) {
  const [showDetails, setShowDetails] = useState(false);

  if (!result) {
    return (
      <Card className="text-center py-8">
        <Calculator size={40} className="mx-auto text-qsolar-muted mb-3" />
        <p className="text-[13px] text-qsolar-text-secondary mb-4">
          {lang === "ar" ? "لم يتم الحساب بعد" : "No results yet"}
        </p>
        <SecondaryButton onClick={onEdit}>
          {lang === "ar" ? "العودة للمكونات" : "Back to Components"}
        </SecondaryButton>
      </Card>
    );
  }

  const specs = [
    {
      label: lang === "ar" ? "عدد الألواح" : "Panels",
      value: result.panelsCount,
      unit: "",
    },
    {
      label: lang === "ar" ? "استطاعة الانفرتر" : "Inverter",
      value: result.inverterPower,
      unit: "W",
    },
    {
      label: lang === "ar" ? "عدد البطاريات" : "Batteries",
      value: result.batteriesCount,
      unit: "",
    },
    {
      label: lang === "ar" ? "جهد النظام" : "Voltage",
      value: result.systemVoltage,
      unit: "V",
    },
    {
      label: lang === "ar" ? "تيار النظام" : "Current",
      value: result.systemCurrent,
      unit: "A",
    },
    {
      label: lang === "ar" ? "مقطع الكابل" : "Cable",
      value: result.cableSection,
      unit: "",
    },
    {
      label: lang === "ar" ? "المساحة" : "Area",
      value: result.requiredArea,
      unit: "m²",
    },
    {
      label: lang === "ar" ? "سعة البطارية" : "Battery",
      value: result.batteryAh,
      unit: "Ah",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-qsolar-surface border border-qsolar-border p-5">
        <p className="text-[11px] font-semibold text-qsolar-text-secondary uppercase tracking-wider">
          {lang === "ar" ? "استطاعة الألواح المطلوبة" : "Required PV Power"}
        </p>
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-[32px] font-bold text-qsolar-orange tabular-nums leading-none">
            {result.pvRequired}
          </span>
          <span className="text-[14px] font-semibold text-qsolar-text-secondary">
            Wp
          </span>
        </div>
        <p className="text-[12px] text-qsolar-muted mt-2 tabular-nums">
          {result.panelsCount} × {components.panelPower}Wp
        </p>
      </div>

      <Card>
        <SectionTitle
          icon={
            <ChartLine size={16} weight="fill" className="text-qsolar-orange" />
          }
        >
          {lang === "ar" ? "المواصفات" : "Specifications"}
        </SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          {specs.map((s) => (
            <div
              key={s.label}
              className="rounded-md bg-qsolar-surface-2 border border-qsolar-border p-3"
            >
              <p className="text-[10px] font-semibold text-qsolar-text-secondary uppercase tracking-wider leading-tight">
                {s.label}
              </p>
              <p className="mt-1 text-[16px] font-bold text-qsolar-text tabular-nums leading-tight">
                {s.value}
                {s.unit && (
                  <span className="text-[10px] font-medium text-qsolar-muted ms-1">
                    {s.unit}
                  </span>
                )}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {result.warnings.length > 0 && (
        <div className="rounded-lg bg-qsolar-yellow/10 border border-qsolar-yellow/30 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Warning size={16} weight="fill" className="text-qsolar-yellow" />
            <span className="text-[13px] font-semibold text-qsolar-yellow">
              {lang === "ar" ? "تحذيرات" : "Warnings"}
            </span>
          </div>
          <ul className="space-y-1.5">
            {result.warnings.map((w, i) => (
              <li
                key={i}
                className="text-[12px] text-qsolar-text leading-relaxed"
              >
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowDetails(!showDetails)}
        className="w-full flex items-center justify-between p-4 rounded-lg bg-qsolar-surface border border-qsolar-border touch-manipulation active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange"
      >
        <span className="flex items-center gap-2 text-[14px] font-semibold text-qsolar-text">
          <Calculator size={16} weight="fill" className="text-qsolar-orange" />
          {lang === "ar" ? "تفاصيل العمليات الحسابية" : "Calculation Details"}
        </span>
        <CaretDown
          size={16}
          className={`text-qsolar-muted transition-transform ${showDetails ? "rotate-180" : ""}`}
        />
      </button>

      {showDetails && (
        <div className="space-y-2">
          <Formula
            label={lang === "ar" ? "إجمالي الطاقة" : "Total Energy"}
            value={`${result.totalEnergy} Wh`}
            formula="Σ (Power × Hours)"
          />
          <Formula
            label={lang === "ar" ? "استطاعة الألواح" : "PV Power"}
            value={`${result.pvRequired} Wp`}
            formula={`(${result.totalEnergy} × ${system.lossFactor}) ÷ (${system.peakSunHours} × ${Math.round(system.chargerEfficiency * 100)}%)`}
          />
          <Formula
            label={lang === "ar" ? "سعة البطارية" : "Battery"}
            value={`${result.batteryAh} Ah`}
            formula={`(${result.nightEnergy} × ${system.autonomyDays}) ÷ (${result.dod}% × ${Math.round(system.batteryEfficiency * 100)}% × ${result.systemVoltage}V)`}
          />
          <Formula
            label={lang === "ar" ? "استطاعة الانفرتر" : "Inverter"}
            value={`${result.inverterPower} W`}
            formula={`(${result.maxSimultaneousLoad} × ${Math.round((1 + system.inverterMargin) * 100)}%) ÷ ${Math.round(system.inverterEfficiency * 100)}%`}
          />
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <SecondaryButton onClick={onEdit} className="flex-1">
          <PencilSimple size={16} /> {lang === "ar" ? "تعديل" : "Edit"}
        </SecondaryButton>
        <PrimaryButton onClick={onSave} className="flex-[2]">
          <FloppyDisk size={16} weight="fill" />{" "}
          {lang === "ar" ? "حفظ في السجل" : "Save"}
        </PrimaryButton>
      </div>
    </div>
  );
}

function Formula({
  label,
  value,
  formula,
}: {
  label: string;
  value: string;
  formula: string;
}) {
  return (
    <div className="rounded-md bg-qsolar-surface-2 border border-qsolar-border p-3">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-[10px] font-semibold text-qsolar-text-secondary uppercase tracking-wider">
          {label}
        </span>
        <span className="text-[13px] font-bold text-qsolar-orange tabular-nums">
          {value}
        </span>
      </div>
      <code className="block text-[11px] text-qsolar-text-secondary tabular-nums font-mono break-words leading-relaxed">
        {formula}
      </code>
    </div>
  );
}
