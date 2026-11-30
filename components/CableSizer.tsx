"use client";

import React, { useState } from "react";
import {
  Ruler,
  ThermometerSimple,
  ArrowRight,
  CheckCircle,
  Warning,
  Info,
  Lightning,
  PencilSimple,
} from "@phosphor-icons/react";

// --- Constants & Logic ---

const STANDARD_AREAS = [
  1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500,
  630,
];

type Material = "copper" | "aluminum";
type VoltageDrop = "1" | "2" | "3" | "5";

class CableCalculator {
  // دالة لتقريب نصف القطر لأقرب قيمة "جميلة" (Integer or .5)
  static getSmartRadius(area: number): string {
    const exactRadius = Math.sqrt(area / Math.PI);
    // التقريب لأقرب 0.5
    let rounded = Math.round(exactRadius * 2) / 2;
    // إذا كان الرقم صحيحاً، نحذف الكسر العشري للتنظيف البصري
    if (rounded % 1 === 0) return rounded.toFixed(0);
    return rounded.toFixed(1);
  }

  static calculate(
    current: number,
    distance: number,
    voltage: number,
    material: Material,
    temp: number,
    dropPercent: number,
  ) {
    const rho = material === "copper" ? 0.0175 : 0.0282;
    const maxDropV = (voltage * dropPercent) / 100;

    const minArea = (2 * rho * distance * current) / maxDropV;
    let recommendedArea =
      STANDARD_AREAS.find((a) => a >= minArea) || Math.ceil(minArea / 50) * 50;

    const resistance = (2 * rho * distance) / recommendedArea;
    const vDrop = resistance * current;
    const vDropPct = (vDrop / voltage) * 100;

    let derating = 1;
    if (temp > 30) derating = 0.94;
    if (temp > 35) derating = 0.87;
    if (temp > 40) derating = 0.79;
    if (temp > 45) derating = 0.71;
    if (temp > 50) derating = 0.61;

    const capacities: Record<number, number> = {
      1.5: 15,
      2.5: 21,
      4: 28,
      6: 36,
      10: 50,
      16: 68,
      25: 89,
      35: 110,
      50: 133,
      70: 170,
      95: 210,
      120: 240,
      150: 275,
      185: 310,
      240: 365,
      300: 415,
      400: 500,
      500: 600,
    };
    const baseCap = capacities[recommendedArea] || recommendedArea * 1.2;
    const thermalCap = Math.round(baseCap * derating);

    let status: "success" | "warning" = "success";
    let msg = "التصميم مثالي وآمن.";

    if (vDropPct > dropPercent) {
      status = "warning";
      msg = "هبوط الجهد مرتفع (يتجاوز الحد المسموح).";
    }

    return {
      minArea: minArea.toFixed(2),
      recommendedArea,
      smartRadius: this.getSmartRadius(recommendedArea),
      vDrop: vDrop.toFixed(2),
      vDropPct: vDropPct.toFixed(2),
      thermalCap,
      powerLoss: (Math.pow(current, 2) * resistance).toFixed(1),
      status,
      msg,
    };
  }
}

// --- UI Components ---

const NumberInput = ({
  label,
  icon,
  value,
  onChange,
  suffix,
  placeholder,
}: any) => (
  <div className="group">
    <label className="text-xs font-medium text-qsolar-text-secondary mb-1.5 flex items-center gap-1.5">
      {icon} {label}
    </label>
    <div className="relative">
      <input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-12 bg-qsolar-surface border border-qsolar-border rounded-lg px-4 pr-10 text-base text-qsolar-text focus:border-qsolar-orange focus:ring-1 focus:ring-qsolar-orange/50 outline-none transition-all font-mono tabular-nums placeholder:text-qsolar-muted/30"
      />
      {suffix && (
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-qsolar-muted font-bold pointer-events-none">
          {suffix}
        </span>
      )}
    </div>
  </div>
);

const SegmentedControl = ({ options, value, onChange }: any) => (
  <div className="flex bg-qsolar-surface p-1 rounded-lg border border-qsolar-border">
    {options.map((opt: any) => (
      <button
        key={opt.value}
        onClick={() => onChange(opt.value)}
        className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all duration-200 ${
          value === opt.value
            ? "bg-qsolar-bg text-qsolar-orange shadow-sm border border-qsolar-border/50"
            : "text-qsolar-muted hover:text-qsolar-text"
        }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

// --- Main Page ---

export default function CableSizerPage() {
  const [current, setCurrent] = useState("");
  const [distance, setDistance] = useState("");
  const [voltage, setVoltage] = useState("");
  const [temp, setTemp] = useState("40");
  const [material, setMaterial] = useState<Material>("copper");
  const [drop, setDrop] = useState<VoltageDrop>("3");

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleCalc = () => {
    if (!current || !distance || !voltage) return;
    setLoading(true);
    setTimeout(() => {
      const res = CableCalculator.calculate(
        parseFloat(current),
        parseFloat(distance),
        parseFloat(voltage),
        material,
        parseFloat(temp),
        parseFloat(drop),
      );
      setResult(res);
      setLoading(false);
    }, 400);
  };

  const resetForm = () => {
    setResult(null);
  };

  return (
    <div className="h-dvh flex flex-col bg-qsolar-bg text-qsolar-text overflow-hidden relative">
      {/* Floating Back Button */}
      <button
        onClick={() => (result ? resetForm() : window.history.back())}
        className="absolute top-6 right-6 z-50 w-10 h-10 flex items-center justify-center rounded-full bg-qsolar-surface border border-qsolar-border text-qsolar-text hover:bg-qsolar-surface-2 hover:border-qsolar-orange transition-all active:scale-95 shadow-lg"
        aria-label="عودة"
      >
        <ArrowRight weight="bold" size={20} />
      </button>

      {/* Single Scrollable Container */}
      <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-10 pt-24 px-5">
        <div className="max-w-xl mx-auto space-y-6">
          {/* Title Section */}
          {!result && (
            <div className="text-center space-y-1 mb-6 animate-in fade-in slide-in-from-top-4">
              <h1 className="text-2xl font-bold text-qsolar-text">
                حاسبة الكابلات
              </h1>
              <p className="text-sm text-qsolar-muted">
                تحديد المقطع ونصف القطر الأمثل
              </p>
            </div>
          )}

          {/* Input Form - Collapsible */}
          <div
            className={`transition-all duration-500 ease-in-out overflow-hidden ${result ? "max-h-0 opacity-0 hidden" : "max-h-[1000px] opacity-100"}`}
          >
            <div className="bg-qsolar-surface border border-qsolar-border rounded-2xl p-5 shadow-sm space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <NumberInput
                  label="التيار"
                  icon={
                    <Lightning
                      weight="fill"
                      className="text-qsolar-orange"
                      size={14}
                    />
                  }
                  value={current}
                  onChange={setCurrent}
                  suffix="A"
                  placeholder="0.0"
                />
                <NumberInput
                  label="الجهد"
                  icon={
                    <Ruler
                      weight="fill"
                      className="text-qsolar-blue"
                      size={14}
                    />
                  }
                  value={voltage}
                  onChange={setVoltage}
                  suffix="V"
                  placeholder="0"
                />
              </div>

              <NumberInput
                label="مسافة التمديد"
                icon={
                  <Ruler
                    weight="fill"
                    className="text-qsolar-muted"
                    size={14}
                  />
                }
                value={distance}
                onChange={setDistance}
                suffix="m"
                placeholder="0"
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-qsolar-text-secondary mb-1.5 block">
                    المادة
                  </label>
                  <SegmentedControl
                    value={material}
                    onChange={setMaterial}
                    options={[
                      { value: "copper", label: "نحاس" },
                      { value: "aluminum", label: "ألمنيوم" },
                    ]}
                  />
                </div>
                <NumberInput
                  label="الحرارة"
                  icon={
                    <ThermometerSimple
                      weight="fill"
                      className="text-qsolar-red"
                      size={14}
                    />
                  }
                  value={temp}
                  onChange={setTemp}
                  suffix="°C"
                  placeholder="40"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-qsolar-text-secondary mb-1.5 block">
                  نسبة الهبوط المسموح
                </label>
                <SegmentedControl
                  value={drop}
                  onChange={setDrop}
                  options={[
                    { value: "1", label: "1%" },
                    { value: "2", label: "2%" },
                    { value: "3", label: "3%" },
                    { value: "5", label: "5%" },
                  ]}
                />
              </div>

              <button
                onClick={handleCalc}
                disabled={loading || !current}
                className={`w-full h-14 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-all duration-300 mt-2 ${
                  loading
                    ? "bg-qsolar-surface-2 text-qsolar-muted cursor-wait"
                    : "bg-qsolar-orange text-qsolar-bg hover:brightness-110 active:scale-[0.98]"
                }`}
              >
                {loading ? "جاري الحساب..." : "احسب المقطع"}
              </button>
            </div>
          </div>

          {/* Result Card */}
          {result && (
            <div className="animate-in zoom-in-95 duration-500">
              <div className="bg-qsolar-surface border border-qsolar-border rounded-2xl overflow-hidden shadow-xl relative">
                <div className="p-6 flex flex-col items-center">
                  {/* THE HERO CIRCLE with Radius Line */}
                  <div className="relative mb-8 group mt-2">
                    {/* Outer Glow */}
                    <div
                      className={`absolute inset-0 rounded-full blur-3xl opacity-20 scale-110 ${
                        result.status === "warning"
                          ? "bg-qsolar-yellow"
                          : result.status === "info"
                            ? "bg-qsolar-blue"
                            : "bg-qsolar-green"
                      }`}
                    />

                    {/* The Cable Cross-Section Visual */}
                    <div
                      className={`w-48 h-48 rounded-full border-4 flex items-center justify-center relative bg-qsolar-bg shadow-inner ${
                        result.status === "warning"
                          ? "border-qsolar-yellow/50"
                          : result.status === "info"
                            ? "border-qsolar-blue/50"
                            : "border-qsolar-green/50"
                      }`}
                    >
                      {/* Inner Core Representation */}
                      <div
                        className={`w-40 h-40 rounded-full opacity-10 absolute ${
                          material === "copper"
                            ? "bg-qsolar-orange"
                            : "bg-qsolar-muted"
                        }`}
                      />

                      {/* SVG for Radius Line */}
                      <svg
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        viewBox="0 0 100 100"
                      >
                        {/* Line from Center (50,50) to Right Edge (approx 92,50 considering border) */}
                        <line
                          x1="50"
                          y1="50"
                          x2="92"
                          y2="50"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeDasharray="4 2"
                          className="text-qsolar-text opacity-60"
                        />
                        {/* Dot at Center */}
                        <circle
                          cx="50"
                          cy="50"
                          r="2"
                          className="fill-qsolar-text opacity-80"
                        />
                        {/* Dot at Edge */}
                        <circle
                          cx="92"
                          cy="50"
                          r="2"
                          className="fill-qsolar-text opacity-80"
                        />
                      </svg>

                      {/* Label positioned along the radius line */}
                      <div className="absolute top-[42%] left-[65%] bg-qsolar-bg/90 px-1.5 py-0.5 rounded text-[9px] font-bold text-qsolar-text border border-qsolar-border/50 whitespace-nowrap">
                        r
                      </div>

                      {/* Main Value Display */}
                      <div className="z-10 flex flex-col items-center -translate-y-3">
                        <span
                          className={`text-5xl font-bold tabular-nums tracking-tight ${
                            result.status === "warning"
                              ? "text-qsolar-yellow"
                              : result.status === "info"
                                ? "text-qsolar-blue"
                                : "text-qsolar-green"
                          }`}
                        >
                          {result.smartRadius}
                        </span>
                        <span className="text-xs text-qsolar-text-secondary font-medium mt-1">
                          mm
                        </span>
                      </div>
                    </div>

                    {/* Badge: Standard Area */}
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-qsolar-surface-2 border border-qsolar-border px-4 py-1.5 rounded-full shadow-sm whitespace-nowrap flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-qsolar-orange"></span>
                      <span className="text-xs font-bold text-qsolar-text">
                        المعيار: {result.recommendedArea} mm²
                      </span>
                    </div>
                  </div>

                  {/* Status Message */}
                  <div
                    className={`text-center mb-6 px-4 py-2.5 rounded-xl w-full border ${
                      result.status === "warning"
                        ? "bg-qsolar-yellow/5 border-qsolar-yellow/20 text-qsolar-yellow"
                        : result.status === "info"
                          ? "bg-qsolar-blue/5 border-qsolar-blue/20 text-qsolar-blue"
                          : "bg-qsolar-green/5 border-qsolar-green/20 text-qsolar-green"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 text-sm font-bold">
                      {result.status === "warning" ? (
                        <Warning weight="fill" />
                      ) : result.status === "info" ? (
                        <Info weight="fill" />
                      ) : (
                        <CheckCircle weight="fill" />
                      )}
                      {result.msg}
                    </div>
                  </div>

                  {/* Technical Specs Grid */}
                  <div className="w-full grid grid-cols-2 gap-px bg-qsolar-border rounded-xl overflow-hidden border border-qsolar-border mb-6">
                    <SpecItem
                      label="هبوط الجهد"
                      value={`${result.vDrop} V`}
                      sub={`(${result.vDropPct}%)`}
                    />
                    <SpecItem
                      label="القدرة الحرارية"
                      value={`${result.thermalCap} A`}
                      sub={`@ ${temp}°C`}
                    />
                    <SpecItem
                      label="الفقد الحراري"
                      value={`${result.powerLoss} W`}
                      highlight
                    />
                    <SpecItem
                      label="المقطع النظري"
                      value={`${result.minArea} mm²`}
                    />
                  </div>

                  {/* Edit Action */}
                  <button
                    onClick={resetForm}
                    className="w-full py-3.5 rounded-xl border border-qsolar-border text-qsolar-text-secondary hover:text-qsolar-text hover:bg-qsolar-surface-2 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <PencilSimple weight="bold" size={16} />
                    تعديل القيم وحساب جديد
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function SpecItem({ label, value, sub, highlight }: any) {
  return (
    <div
      className={`bg-qsolar-surface p-4 flex flex-col justify-center items-start min-h-[80px] ${highlight ? "bg-qsolar-surface-2" : ""}`}
    >
      <span className="text-[10px] uppercase tracking-wider font-bold text-qsolar-muted mb-1">
        {label}
      </span>
      <span
        className={`text-base font-bold tabular-nums ${highlight ? "text-qsolar-orange" : "text-qsolar-text"}`}
      >
        {value}
      </span>
      {sub && (
        <span className="text-[10px] text-qsolar-muted mt-0.5">{sub}</span>
      )}
    </div>
  );
}
