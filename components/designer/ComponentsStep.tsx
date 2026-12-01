"use client";
import { useMemo, useState, useEffect } from "react";
import {
  BatteryFull,
  Lightning,
  SolarPanel,
  Sparkle,
  Spinner,
} from "@phosphor-icons/react";
import {
  ComponentSettings,
  Device,
  SystemSettings,
  estimatePVPower,
  recommendPanelPower,
  recommendSystemVoltage,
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
// استيراد دالة الحفظ
import { saveDesignToHistory } from "@/lib/db";

type Lang = "ar" | "en";
interface Props {
  components: ComponentSettings;
  devices: Device[];
  system: SystemSettings;
  onChange: (c: ComponentSettings) => void;
  onCalculate: () => void;
  onBack: () => void;
  lang: Lang;
}

export function ComponentsStep({
  components,
  devices,
  system,
  onChange,
  onCalculate,
  onBack,
  lang,
}: Props) {
  const [calculating, setCalculating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const set = <K extends keyof ComponentSettings>(
    k: K,
    v: ComponentSettings[K],
  ) => onChange({ ...components, [k]: v });

  const estimatedPV = useMemo(
    () => estimatePVPower(devices, system),
    [devices, system],
  );
  const recPanel = recommendPanelPower(estimatedPV);
  const recVoltage = recommendSystemVoltage(estimatedPV);

  const calculationSteps =
    lang === "ar"
      ? [
          "تحليل الأحمال واستهلاك الطاقة...",
          "تقدير استطاعة الألواح الشمسية...",
          "حساب سعة البطاريات اللازمة...",
          "تحديد مواصفات الانفرتر والجهد...",
          "إنهاء التصميم وحساب المكونات...",
        ]
      : [
          "Analyzing loads & energy consumption...",
          "Estimating required solar panel power...",
          "Calculating required battery capacity...",
          "Determining inverter specs & voltage...",
          "Finalizing design & components...",
        ];

  useEffect(() => {
    if (!calculating) {
      setProgress(0);
      setCurrentStepIndex(0);
      return;
    }

    // محاكاة تقدم حقيقي وسلس
    const totalDuration = 13000;
    const intervalTime = 50;
    const stepsCount = calculationSteps.length;

    let startTime = Date.now();

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const initialBurstDuration = 1000;
      const rawProgress =
        elapsed < initialBurstDuration
          ? (elapsed / initialBurstDuration) * 50
          : 50 +
            ((elapsed - initialBurstDuration) /
              (totalDuration - initialBurstDuration)) *
              49;

      setProgress(rawProgress);

      const stepIndex = Math.min(
        Math.floor((rawProgress / 100) * stepsCount),
        stepsCount - 1,
      );
      setCurrentStepIndex(stepIndex);

      if (elapsed >= totalDuration) {
        clearInterval(timer);
        setProgress(100);

        setTimeout(async () => {
          setCalculating(false);

          // حفظ النتائج في قاعدة البيانات المحلية (IndexedDB)
          await saveDesignToHistory(
            { components, devices, system },
            { estimatedPV, recPanel, recVoltage },
          );

          onCalculate();

          // --- التمرير داخل الحاوية الداخلية ---
          requestAnimationFrame(() => {
            const scrollContainer =
              document.querySelector("[data-scroll-area]");
            if (scrollContainer) {
              scrollContainer.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            } else {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          });
        }, 400);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [
    calculating,
    calculationSteps.length,
    onCalculate,
    components,
    devices,
    system,
    estimatedPV,
    recPanel,
    recVoltage,
  ]);

  const handleCalculate = () => {
    if (calculating) return;
    setCalculating(true);
  };

  return (
    <div className="space-y-4">
      {/* ───── الألواح الشمسية ───── */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <SectionTitle
            icon={
              <SolarPanel
                size={16}
                weight="fill"
                className="text-qsolar-orange"
              />
            }
          >
            {lang === "ar" ? "الألواح الشمسية" : "Solar Panels"}
          </SectionTitle>
          <span className="inline-flex items-center gap-1 rounded-full bg-qsolar-orange/15 px-2 py-0.5 text-[10px] font-bold text-qsolar-orange">
            <Sparkle size={10} weight="fill" />
            {lang === "ar" ? `${recPanel}Wp` : `${recPanel}Wp`}
          </span>
        </div>

        <Field
          label={lang === "ar" ? "استطاعة اللوح (Wp)" : "Panel Power (Wp)"}
          hint={
            lang === "ar"
              ? `موصى به: ${recPanel} Wp`
              : `Recommended: ${recPanel} Wp`
          }
        >
          <NumberInput
            value={components.panelPower}
            onCommit={(v) => set("panelPower", v)}
            placeholder={String(recPanel)}
            aria-label={lang === "ar" ? "استطاعة اللوح" : "Panel Power"}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <Field
            label={lang === "ar" ? "جهد اللوح (V)" : "Panel Voltage (V)"}
            hint={lang === "ar" ? "عادة 48" : "Usually 48"}
          >
            <NumberInput
              value={components.panelVoltage}
              onCommit={(v) => set("panelVoltage", v)}
              placeholder="24"
              aria-label={lang === "ar" ? "جهد اللوح" : "Panel Voltage"}
            />
          </Field>
          <Field
            label={lang === "ar" ? "مساحة اللوح (م²)" : "Panel Area (m²)"}
            hint={lang === "ar" ? "نموذجي: 2.0–2.6" : "Typical: 2.0–2.6"}
          >
            <NumberInput
              value={components.panelArea}
              decimals
              onCommit={(v) => set("panelArea", v)}
              placeholder="2.2"
              aria-label={lang === "ar" ? "مساحة اللوح" : "Panel Area"}
            />
          </Field>
        </div>
      </Card>

      {/* ───── البطاريات ───── */}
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
          {lang === "ar" ? "البطاريات" : "Batteries"}
        </SectionTitle>

        <div className="grid grid-cols-2 gap-3">
          <Field
            label={lang === "ar" ? "السعة (Ah)" : "Capacity (Ah)"}
            hint={lang === "ar" ? "مثال: 100–300" : "e.g. 100–300"}
          >
            <NumberInput
              value={components.batteryCapacity}
              onCommit={(v) => set("batteryCapacity", v)}
              placeholder="200"
              aria-label={lang === "ar" ? "سعة البطارية" : "Battery Capacity"}
            />
          </Field>
          <Field
            label={lang === "ar" ? "الجهد (V)" : "Voltage (V)"}
            hint={lang === "ar" ? "عادة 12" : "Usually 12"}
          >
            <NumberInput
              value={components.batteryVoltage}
              onCommit={(v) => set("batteryVoltage", v)}
              placeholder="12"
              aria-label={lang === "ar" ? "جهد البطارية" : "Battery Voltage"}
            />
          </Field>
        </div>

        <p className="mt-3 text-[11px] text-qsolar-muted leading-relaxed">
          {lang === "ar"
            ? system.batteryType === "lithium"
              ? "البطارية المختارة: ليثيوم (DoD 80%) — سعة أصغر تكفي"
              : "البطارية المختارة: رصاصي (DoD 50%) — تحتاج سعة أكبر"
            : system.batteryType === "lithium"
              ? "Selected battery: Lithium (DoD 80%) — smaller capacity needed"
              : "Selected battery: Lead-Acid (DoD 50%) — larger capacity needed"}
        </p>
      </Card>

      {/* ───── جهد النظام ───── */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <SectionTitle
            icon={
              <Lightning
                size={16}
                weight="fill"
                className="text-qsolar-orange"
              />
            }
          >
            {lang === "ar" ? "جهد النظام" : "System Voltage"}
          </SectionTitle>
          <span className="inline-flex items-center gap-1 rounded-full bg-qsolar-blue/10 px-2 py-0.5 text-[10px] font-bold text-qsolar-blue">
            {lang === "ar" ? `موصى به ${recVoltage}V` : `Rec. ${recVoltage}V`}
          </span>
        </div>

        <Segmented
          value={String(components.systemVoltage ?? "auto")}
          onChange={(v) =>
            set("systemVoltage", v === "auto" ? null : parseInt(v))
          }
          options={[
            { value: "12", label: "12V" },
            { value: "24", label: "24V" },
            { value: "48", label: "48V" },
            {
              value: "auto",
              label:
                lang === "ar"
                  ? `تلقائي (${recVoltage}V)`
                  : `Auto (${recVoltage}V)`,
            },
          ]}
        />

        <p className="mt-3 text-[11px] text-qsolar-muted leading-relaxed">
          {lang === "ar"
            ? "نظام 12V للأحمال الصغيرة (< 1.5kW) — 24V للمتوسطة — 48V للكبيرة (> 4kW). «تلقائي» يختار الأنسب بناءً على أجهزتك."
            : "12V for small loads (< 1.5kW) — 24V for medium — 48V for large (> 4kW). «Auto» picks the best based on your devices."}
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_2fr]">
        <PrimaryButton
          onClick={handleCalculate}
          disabled={calculating}
          className={`relative h-12 w-full items-center justify-center transition-all duration-300 ${
            calculating
              ? "bg-qsolar-orange/80 cursor-wait text-white"
              : "hover:bg-qsolar-orange"
          }`}
        >
          <div className="flex items-center justify-center gap-2 w-full">
            {calculating ? (
              <>
                <Spinner size={18} weight="bold" className="animate-spin" />
                <span>{calculationSteps[currentStepIndex]}</span>
              </>
            ) : (
              <span>
                {lang === "ar" ? "احسب التجميعة" : "Calculate System"}
              </span>
            )}
          </div>

          {/* شريط التقدم الاحترافي */}
          {calculating && (
            <div className="absolute bottom-0 left-0 h-1 bg-white/30 w-full overflow-hidden rounded-b-lg">
              <div
                className="h-full bg-white transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </PrimaryButton>
        <SecondaryButton
          onClick={onBack}
          className="h-12 w-full items-center justify-center"
        >
          {lang === "ar" ? "السابق" : "Back"}
        </SecondaryButton>
      </div>
    </div>
  );
}
