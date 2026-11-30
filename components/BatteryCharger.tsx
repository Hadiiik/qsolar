"use client";

import React, { useState, useMemo } from "react";
import {
  ArrowRight,
  BatteryCharging,
  Ruler as Bolt,
  Gauge,
  Timer,
  Lightning,
  ShieldCheck,
  Info,
  Plug,
  ThermometerSimple,
} from "@phosphor-icons/react";

// --- Logic Class ---

class ChargerCalculator {
  static calculate(
    voltage: number,
    capacityAh: number,
    currentPercent: number,
    targetPercent: number,
    bmsMax: number,
    inverterMaxCurrent: number,
    inverterMaxPower: number,
    efficiency: number,
    slowdown: number,
  ) {
    // 1. Basic Energy Calculations
    const capacityKwh = (capacityAh * voltage) / 1000;
    const currentAh = (capacityAh * currentPercent) / 100;
    const targetAh = (capacityAh * targetPercent) / 100;
    const neededAh = Math.max(0, targetAh - currentAh);
    const neededEnergy = (neededAh * voltage) / 1000;

    // 2. Current Limits
    const maxCurrentByPower = inverterMaxPower / voltage;
    const theoreticalMaxCurrent = Math.min(
      bmsMax,
      inverterMaxCurrent,
      maxCurrentByPower,
    );

    // 3. Actual Charging Current (with slowdown factor)
    // Slowdown is percentage (e.g., 10%), so we divide by 1.10
    const slowdownFactor = 1 + slowdown / 100;
    const actualChargeCurrent = theoreticalMaxCurrent / slowdownFactor;

    // 4. Power Calculations
    const powerBeforeEfficiency = actualChargeCurrent * voltage;
    const powerAfterEfficiency = powerBeforeEfficiency * (efficiency / 100);

    // 5. Time Calculation
    // Time = Needed Ah / (Actual Current * Efficiency Factor)
    // Note: Efficiency affects how much current actually stores energy
    let hoursNeeded = 0;
    if (actualChargeCurrent > 0 && neededAh > 0) {
      hoursNeeded = neededAh / (actualChargeCurrent * (efficiency / 100));
    }

    // Format Time String
    let timeString = "";
    if (hoursNeeded <= 0 || neededAh <= 0) {
      timeString = "مكتمل";
    } else if (hoursNeeded < 1) {
      const minutes = Math.round(hoursNeeded * 60);
      timeString = `${minutes} دقيقة`;
    } else if (hoursNeeded < 24) {
      const h = Math.floor(hoursNeeded);
      const m = Math.round((hoursNeeded - h) * 60);
      timeString = `${h} س ${m > 0 ? `${m} د` : ""}`;
    } else {
      const d = Math.floor(hoursNeeded / 24);
      const h = Math.round(hoursNeeded % 24);
      timeString = `${d} ي ${h} س`;
    }

    return {
      capacityKwh: capacityKwh.toFixed(2),
      currentAh: currentAh.toFixed(1),
      neededAh: neededAh.toFixed(1),
      neededEnergy: neededEnergy.toFixed(2),
      theoreticalMaxCurrent: theoreticalMaxCurrent.toFixed(1),
      maxCurrentByPower: maxCurrentByPower.toFixed(1),
      actualChargeCurrent: actualChargeCurrent.toFixed(1),
      powerAfterEfficiency: Math.round(powerAfterEfficiency),
      hoursNeeded,
      timeString,
      efficiency,
      slowdownFactor: slowdownFactor.toFixed(2),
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
  type = "text",
  inputMode = "decimal",
}: any) => (
  <div className="group">
    <label className="text-xs font-medium text-qsolar-text-secondary mb-1.5 flex items-center gap-1.5">
      {icon} {label}
    </label>
    <div className="relative">
      <input
        type={type}
        inputMode={inputMode}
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

const SliderField = ({
  label,
  value,
  onChange,
  min,
  max,
  step,
  suffix,
  info,
}: any) => (
  <div className="mb-4">
    <div className="flex justify-between items-center mb-2">
      <label className="text-xs font-medium text-qsolar-text-secondary">
        {label}
      </label>
      <span className="text-sm font-bold text-qsolar-orange tabular-nums">
        {value}
        {suffix}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-2 bg-qsolar-surface-2 rounded-lg appearance-none cursor-pointer accent-qsolar-orange"
    />
    {info && (
      <p className="text-[10px] text-qsolar-muted mt-1.5 leading-relaxed">
        {info}
      </p>
    )}
  </div>
);

const SpecItem = ({ label, value, sub, highlight }: any) => (
  <div
    className={`bg-qsolar-surface p-3 flex flex-col justify-center items-start min-h-[70px] rounded-lg border border-qsolar-border/50 ${highlight ? "bg-qsolar-surface-2" : ""}`}
  >
    <span className="text-[10px] uppercase tracking-wider font-bold text-qsolar-muted mb-1">
      {label}
    </span>
    <span
      className={`text-sm font-bold tabular-nums ${highlight ? "text-qsolar-orange" : "text-qsolar-text"}`}
    >
      {value}
    </span>
    {sub && <span className="text-[9px] text-qsolar-muted mt-0.5">{sub}</span>}
  </div>
);

// --- Main Page ---

export default function BatteryChargerPage() {
  // State
  const [voltage, setVoltage] = useState("48");
  const [capacity, setCapacity] = useState("200");
  const [currentPct, setCurrentPct] = useState(20);
  const [targetPct, setTargetPct] = useState(90);

  const [bmsMax, setBmsMax] = useState(100);
  const [invMaxCurr, setInvMaxCurr] = useState(80);
  const [invMaxPow, setInvMaxPow] = useState(5000);
  const [efficiency, setEfficiency] = useState(90);
  const [slowdown, setSlowdown] = useState(10);

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Derived Values for UI Feedback
  const estimatedKwh = useMemo(() => {
    const v = parseFloat(voltage) || 0;
    const c = parseFloat(capacity) || 0;
    return ((v * c) / 1000).toFixed(2);
  }, [voltage, capacity]);

  const handleCalculate = () => {
    if (!voltage || !capacity) return;
    setLoading(true);
    setTimeout(() => {
      const res = ChargerCalculator.calculate(
        parseFloat(voltage),
        parseFloat(capacity),
        currentPct,
        targetPct,
        bmsMax,
        invMaxCurr,
        invMaxPow,
        efficiency,
        slowdown,
      );
      setResult(res);
      setLoading(false);
    }, 400);
  };

  const resetForm = () => setResult(null);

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
      <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-[calc(6rem+env(safe-area-inset-bottom))] pt-24 px-5">
        <div className="max-w-xl mx-auto space-y-6">
          {/* Title */}
          {!result && (
            <div className="text-center space-y-1 mb-6 animate-in fade-in slide-in-from-top-4">
              <h1 className="text-2xl font-bold text-qsolar-text">وقت الشحن</h1>
              <p className="text-sm text-qsolar-muted">
                احسب المدة اللازمة لشحن بطاريتك بدقة
              </p>
            </div>
          )}

          {/* Input Form - Collapsible */}
          <div
            className={`transition-all duration-500 ease-in-out overflow-hidden ${result ? "max-h-0 opacity-0 hidden" : "max-h-[2000px] opacity-100"}`}
          >
            <div className="space-y-5">
              {/* Basic Specs Card */}
              <div className="bg-qsolar-surface border border-qsolar-border rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-qsolar-orange font-bold text-sm mb-2">
                  <BatteryCharging weight="fill" size={16} />
                  <span>مواصفات البطارية</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <NumberInput
                    label="الجهد"
                    icon={<Bolt weight="fill" size={14} />}
                    value={voltage}
                    onChange={setVoltage}
                    suffix="V"
                    placeholder="48"
                  />
                  <NumberInput
                    label="السعة"
                    icon={<Gauge weight="fill" size={14} />}
                    value={capacity}
                    onChange={setCapacity}
                    suffix="Ah"
                    placeholder="200"
                  />
                </div>

                <div className="bg-qsolar-bg/50 rounded-lg p-2.5 flex items-center justify-between border border-qsolar-border/50">
                  <span className="text-xs text-qsolar-muted flex items-center gap-1.5">
                    <Info size={12} /> السعة الكلية:
                  </span>
                  <span className="text-sm font-bold text-qsolar-text tabular-nums">
                    {estimatedKwh} kWh
                  </span>
                </div>

                <SliderField
                  label="نسبة الشحن الحالية"
                  value={currentPct}
                  onChange={setCurrentPct}
                  min={0}
                  max={95}
                  step={5}
                  suffix="%"
                />

                <SliderField
                  label="نسبة الشحن المطلوبة"
                  value={targetPct}
                  onChange={setTargetPct}
                  min={50}
                  max={100}
                  step={5}
                  suffix="%"
                />
              </div>

              {/* Advanced Settings Card */}
              <div className="bg-qsolar-surface border border-qsolar-border rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-qsolar-blue font-bold text-sm mb-2">
                  <ShieldCheck weight="fill" size={16} />
                  <span>حدود النظام</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <NumberInput
                    label="أقصى تيار BMS"
                    icon={<ShieldCheck weight="fill" size={14} />}
                    value={bmsMax}
                    onChange={setBmsMax}
                    suffix="A"
                    placeholder="100"
                    type="number"
                  />
                  <NumberInput
                    label="أقصى تيار انفرتر"
                    icon={<Plug weight="fill" size={14} />}
                    value={invMaxCurr}
                    onChange={setInvMaxCurr}
                    suffix="A"
                    placeholder="80"
                    type="number"
                  />
                </div>
                <NumberInput
                  label="أقصى قدرة انفرتر"
                  icon={<Lightning weight="fill" size={14} />}
                  value={invMaxPow}
                  onChange={setInvMaxPow}
                  suffix="W"
                  placeholder="5000"
                  type="number"
                />

                <div className="pt-2 border-t border-qsolar-border/50 mt-2">
                  <SliderField
                    label="كفاءة الشحن"
                    value={efficiency}
                    onChange={setEfficiency}
                    min={70}
                    max={99}
                    step={1}
                    suffix="%"
                    info="تؤثر الحرارة ونوع الشاحن على الكفاءة"
                  />
                  <SliderField
                    label="معامل الأمان (إبطاء)"
                    value={slowdown}
                    onChange={setSlowdown}
                    min={0}
                    max={30}
                    step={5}
                    suffix="%"
                    info="نسبة خصم من التيار الأقصى لضمان سلامة البطارية"
                  />
                </div>
              </div>

              <button
                onClick={handleCalculate}
                disabled={loading || !voltage || !capacity}
                className={`w-full h-14 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-all duration-300 mt-2 ${
                  loading
                    ? "bg-qsolar-surface-2 text-qsolar-muted cursor-wait"
                    : "bg-qsolar-orange text-qsolar-bg hover:brightness-110 active:scale-[0.98]"
                }`}
              >
                {loading ? "جاري الحساب..." : "احسب وقت الشحن"}
              </button>
            </div>
          </div>

          {/* Result Card */}
          {result && (
            <div className="animate-in zoom-in-95 duration-500">
              <div className="bg-qsolar-surface border border-qsolar-border rounded-2xl overflow-hidden shadow-xl relative">
                <div className="p-6 flex flex-col items-center">
                  {/* Hero Result */}
                  <div className="relative mb-8 mt-2 flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-qsolar-orange/10 flex items-center justify-center mb-4 ring-4 ring-qsolar-orange/20">
                      <Timer
                        weight="fill"
                        size={40}
                        className="text-qsolar-orange"
                      />
                    </div>
                    <span className="text-xs text-qsolar-muted uppercase tracking-widest mb-1">
                      الوقت التقديري
                    </span>
                    <span className="text-5xl font-bold text-qsolar-text tabular-nums tracking-tight">
                      {result.timeString}
                    </span>
                    {result.hoursNeeded > 8 && (
                      <div className="mt-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-qsolar-yellow/10 text-qsolar-yellow text-xs font-medium border border-qsolar-yellow/20">
                        <Info weight="fill" size={12} />
                        وقت طويل نسبياً
                      </div>
                    )}
                  </div>

                  {/* Specs Grid */}
                  <div className="w-full grid grid-cols-2 gap-3 mb-6">
                    <SpecItem
                      label="تيار الشحن الفعلي"
                      value={`${result.actualChargeCurrent} A`}
                      sub={`من أصل ${result.theoreticalMaxCurrent} A نظري`}
                      highlight
                    />
                    <SpecItem
                      label="الطاقة المطلوبة"
                      value={`${result.neededEnergy} kWh`}
                      sub={`(${result.neededAh} Ah)`}
                    />
                    <SpecItem
                      label="قدرة الشحن"
                      value={`${result.powerAfterEfficiency} W`}
                      sub={`بعد كفاءة ${result.efficiency}%`}
                    />
                    <SpecItem
                      label="السعة الكلية"
                      value={`${estimatedKwh} kWh`}
                      sub={`${capacity} Ah @ ${voltage}V`}
                    />
                  </div>

                  {/* Edit Action */}
                  <button
                    onClick={resetForm}
                    className="w-full py-3.5 rounded-xl border border-qsolar-border text-qsolar-text-secondary hover:text-qsolar-text hover:bg-qsolar-surface-2 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    إعادة الحساب بقيم جديدة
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
