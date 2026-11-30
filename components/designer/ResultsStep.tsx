"use client";
import { useEffect, useState } from "react";
import {
  BatteryFull,
  Calculator,
  ChartLine,
  FilePdf,
  Lightning,
  PencilSimple,
  SolarPanel,
  Warning,
} from "@phosphor-icons/react";
import {
  ComponentSettings,
  DesignResult,
  Device,
  SystemSettings,
} from "@/lib/designer";
import {
  Card,
  PrimaryButton,
  SecondaryButton,
  SectionTitle,
} from "./primitives";
import { ThinkingNarrative } from "./ThinkingNarrative";
import { exportReportPDF } from "@/lib/exportReport";

type Lang = "ar" | "en";
interface Props {
  result: DesignResult | null;
  components: ComponentSettings;
  system: SystemSettings;
  devices: Device[];
  onEdit: () => void;
  lang: Lang;
}

export function ResultsStep({
  result,
  components,
  system,
  devices,
  onEdit,
  lang,
}: Props) {
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);

  useEffect(() => {
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleExport = async () => {
    if (!result || exporting) return;
    setExporting(true);
    setExportError(false);
    try {
      await exportReportPDF(devices, result, system, components);
    } catch (e) {
      console.error("PDF export failed:", e);
      setExportError(true);
    } finally {
      setExporting(false);
    }
  };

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

  const roundedInverterPower = Math.ceil(result.inverterPower / 1000);
  const roundedInverterDisplay = `${roundedInverterPower} kW`;

  const hero = [
    {
      key: "panels",
      label: lang === "ar" ? "عدد الألواح" : "Panels",
      value: result.panelsCount,
      unit: "",
      icon: SolarPanel,
      hint:
        lang === "ar"
          ? `${components.panelPower}Wp لكل لوح`
          : `${components.panelPower}Wp each`,
    },
    {
      key: "batteries",
      label: lang === "ar" ? "عدد البطاريات" : "Batteries",
      value: result.batteriesCount,
      unit: "",
      icon: BatteryFull,
      hint:
        lang === "ar"
          ? `${components.batteryCapacity}Ah لكل بطارية`
          : `${components.batteryCapacity}Ah each`,
    },
    {
      key: "inverter",
      label: lang === "ar" ? "استطاعة الانفرتر" : "Inverter Power",
      value: roundedInverterPower,
      unit: "kW",
      icon: Lightning,
      hint: lang === "ar" ? "ذروة الخرج" : "Peak output",
    },
    {
      key: "current",
      label: lang === "ar" ? "تيار النظام" : "System Current",
      value: result.systemCurrent,
      unit: "A",
      icon: ChartLine,
      hint:
        lang === "ar"
          ? `عند ${result.systemVoltage}V`
          : `at ${result.systemVoltage}V`,
    },
  ];

  const secondary = [
    {
      label: lang === "ar" ? "استطاعة الألواح" : "PV Power",
      value: `${result.pvRequired} Wp`,
    },
    {
      label: lang === "ar" ? "جهد النظام" : "System Voltage",
      value: `${result.systemVoltage} V`,
    },
    {
      label: lang === "ar" ? "المساحة" : "Area",
      value: `${result.requiredArea} m²`,
    },
    // {
    //   label: lang === "ar" ? "مقطع الكبل>=" : "Cable",
    //   value: result.cableSection,
    // },
  ];

  return (
    <div className="space-y-6">
      {/* ═══════ 1. سطرا السياق ═══════ */}
      <div className="px-1">
        <div className="flex items-center gap-2">
          <ChartLine
            size={14}
            weight="fill"
            className="text-qsolar-orange shrink-0"
          />
          <h2 className="text-[13px] font-bold text-qsolar-text">
            {lang === "ar" ? "تقرير التصميم" : "Design Report"}
          </h2>
          <span className="text-[11px] text-qsolar-muted tabular-nums ms-auto">
            {new Date().toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB")}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-qsolar-text-secondary leading-relaxed">
          {lang === "ar"
            ? `${system.peakSunHours} ساعات شمس · ${system.autonomyDays} يوم استقلالية · بطارية ${system.batteryType === "lithium" ? "ليثيوم" : "رصاصي"}`
            : `${system.peakSunHours} sun hours · ${system.autonomyDays} autonomy day(s) · ${system.batteryType === "lithium" ? "lithium" : "lead-acid"} battery`}
        </p>
      </div>

      {/* ═══════ 2. الأرقام الأساسية — Grid بلا حاويات ═══════ */}
      <Card className="grid grid-cols-2 gap-x-6 gap-y-7">
        {hero.map((h) => {
          const Icon = h.icon;
          return (
            <div key={h.key}>
              <div className="flex items-center gap-1.5 mb-1">
                <Icon size={14} weight="fill" className="text-qsolar-orange" />
                <span className="text-[11px] font-semibold text-qsolar-text-secondary">
                  {h.label}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-[30px] font-bold text-qsolar-text tabular-nums leading-none">
                  {h.value}
                </span>
                {h.unit && (
                  <span className="text-[12px] font-semibold text-qsolar-muted">
                    {h.unit}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[10px] text-qsolar-muted leading-tight">
                {h.hint}
              </p>
            </div>
          );
        })}
      </Card>

      {/* توصية اختيار الانفرتر لتشغيل الأحمال المتزامنة */}
      <div className="rounded-lg border border-qsolar-orange/30  p-4">
        <div className="flex items-start gap-2">
          <Warning
            size={16}
            weight="fill"
            className="mt-0.5 shrink-0 text-qsolar-orange"
          />
          <div>
            <p className="text-[12px] font-semibold text-qsolar-text">
              {lang === "ar"
                ? "توصية اختيار الانفرتر"
                : "Inverter Selection Recommendation"}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-qsolar-text-secondary">
              {lang === "ar"
                ? `ننصح باختيار انفرتر بقدرة أكبر من ${roundedInverterDisplay}، ويفضل الاستفادة من الاستطاعة التجارية الأعلى، لضمان تشغيل الأحمال المتزامنة بكفاءة وتوفير هامش لتيارات التشغيل المفاجئة، خصوصًا للأجهزة الحثية.`
                : `We recommend selecting an inverter rated above ${roundedInverterDisplay}, preferably the next higher commercial capacity, to safely operate simultaneous loads and provide headroom for startup surges, especially for inductive appliances.`}
            </p>
          </div>
        </div>
      </div>

      {/* ═══════ 3. المعلومات الثانوية ═══════ */}
      <Card>
        <SectionTitle
          icon={
            <ChartLine size={16} weight="fill" className="text-qsolar-orange" />
          }
        >
          {lang === "ar" ? "معلومات مساندة" : "Supporting Info"}
        </SectionTitle>
        <div className="grid grid-cols-2 gap-x-5 gap-y-5">
          {secondary.map((s) => (
            <div key={s.label} className="flex items-baseline justify-between">
              <span className="text-[11px] text-qsolar-text-secondary">
                {s.label}
              </span>
              <span className="text-[13px] font-semibold text-qsolar-text tabular-nums">
                {s.value}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* ═══════ 4. التحذيرات ═══════ */}
      {result.warnings.length > 0 && (
        <div className="rounded-lg bg-qsolar-yellow/10 border border-qsolar-yellow/30 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Warning size={16} weight="fill" className="text-qsolar-yellow" />
            <span className="text-[13px] font-semibold text-qsolar-yellow">
              {lang === "ar" ? "تحذيرات" : "Warnings"}
            </span>
          </div>
          <ul className="space-y-2">
            {result.warnings.map((w, i) => (
              <li
                key={i}
                className="text-[12px] text-qsolar-text leading-relaxed ps-4 relative before:content-['•'] before:absolute before:start-0 before:text-qsolar-yellow before:font-bold"
              >
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ═══════ 5. شرح النتائج (سرد حي — بلا زر إعادة) ═══════ */}
      <Card>
        <ThinkingNarrative
          lang={lang}
          paragraphs={buildNarrative(result, system, components, lang)}
        />
      </Card>

      {/* ═══════ 6. ملاحظة + أزرار ═══════ */}
      <p className="px-1 text-[10px] text-qsolar-muted leading-relaxed text-center">
        {lang === "ar"
          ? "نتائج نظرية — قد تختلف 10–30% حسب الطقس وكفاءة المعدات"
          : "Theoretical results — may vary 10–30% by weather and equipment"}
      </p>

      {exportError && (
        <p role="alert" className="text-center text-[12px] text-red-600">
          {lang === "ar"
            ? "تعذّر تصدير الملف. تحقق من إعدادات التنزيل في المتصفح ثم حاول مجددًا."
            : "The PDF could not be exported. Check your browser's download settings and try again."}
        </p>
      )}

      <div className="flex gap-2">
        <SecondaryButton onClick={onEdit} className="flex-1">
          <PencilSimple size={16} /> {lang === "ar" ? "تعديل" : "Edit"}
        </SecondaryButton>
        <PrimaryButton
          onClick={handleExport}
          disabled={exporting}
          className="flex-[2] disabled:opacity-60"
        >
          <FilePdf size={16} weight="fill" />{" "}
          {exporting
            ? lang === "ar"
              ? "جارٍ التوليد…"
              : "Generating…"
            : lang === "ar"
              ? "تصدير PDF"
              : "Export PDF"}
        </PrimaryButton>
      </div>
    </div>
  );
}

/** تقريب استطاعة الانفرتر إلى أقرب ألف واط وتحويلها إلى kW */
function formatInverterPower(power: number): string {
  return `${Math.ceil(power / 1000)} kW`;
}

/** اختيار عشوائي من مصفوفة */
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildNarrative(
  r: DesignResult,
  s: SystemSettings,
  c: ComponentSettings,
  lang: Lang,
): string[] {
  if (lang === "ar") {
    /* ─── الفقرة 1: حساب الاستهلاك ─── */
    const intro = pick([
      `أول خطوة كانت حساب استهلاكك اليومي. وجدنا ${r.totalEnergy} واط·ساعة، منها ${r.dayEnergy} في النهار و${r.nightEnergy} في الليل. على هذا الرقم بُني كل شيء لاحقًا.`,
      `بدأنا من استهلاكك: ${r.totalEnergy} واط·ساعة يوميًا. ${r.dayEnergy} منها تُستهلك نهارًا، و${r.nightEnergy} ليلًا. هذا الرقم هو الأساس الذي انطلقنا منه.`,
      `قبل أي حساب، جمّعنا استهلاك أجهزتك فبلغ ${r.totalEnergy} واط·ساعة في اليوم — ${r.dayEnergy} نهارًا و${r.nightEnergy} ليلًا. كل ما يلي يعتمد على هذا الرقم.`,
      `الرقم الذي بدأنا به هو استهلاكك اليومي: ${r.totalEnergy} واط·ساعة. تفصيله: ${r.dayEnergy} في النهار، ${r.nightEnergy} في الليل. من هنا انطلقنا.`,
    ]);

    /* ─── الفقرة 2: الألواح ─── */
    const panels = pick([
      `لتغطية هذا الاستهلاك من الشمس، قسمنا الطاقة على ${s.peakSunHours} ساعات ذروة، مع كفاءة شاحن ${Math.round(s.chargerEfficiency * 100)}% ومعامل فقد ${s.lossFactor}. الناتج ${r.pvRequired} واط ذروة — أي ${r.panelsCount} لوحًا بقدرة ${c.panelPower} واط لكل منها.`,
      `احتجنا معرفة كم لوحًا يكفي. قسمنا الطاقة على ${s.peakSunHours} ساعات شمس، ووضعنا في الحسبان كفاءة الشاحن (${Math.round(s.chargerEfficiency * 100)}%) ومعامل الفقد (${s.lossFactor}). النتيجة: ${r.pvRequired} واط ذروة، أو ${r.panelsCount} ألواح بقدرة ${c.panelPower} واط.`,
      `الألواح وُزّنت بحسب ${s.peakSunHours} ساعات ذروة، مع خصم كفاءة الشاحن (${Math.round(s.chargerEfficiency * 100)}%) والفقد (${s.lossFactor}). طلبنا ${r.pvRequired} واط ذروة — نغطيها بـ ${r.panelsCount} لوحًا، كل واحد ${c.panelPower} واط.`,
      `لحساب الألواح، اعتمدنا على ${s.peakSunHours} ساعات شمس يوميًا، وطبّقنا كفاءة شاحن ${Math.round(s.chargerEfficiency * 100)}% مع معامل فقد ${s.lossFactor}. الناتج ${r.pvRequired} واط ذروة، وهو ما يتحقق بـ ${r.panelsCount} لوحًا من فئة ${c.panelPower} واط.`,
    ]);

    /* ─── الفقرة 3: البطاريات ─── */
    const batteries = pick([
      `أما الليل، فيحتاج تخزينًا. مع بطارية ${s.batteryType === "lithium" ? "ليثيوم بعمق تفريغ 80%" : "رصاصي بعمق تفريغ 50%"}, و${s.autonomyDays} يوم استقلالية، وكفاءة ${Math.round(s.batteryEfficiency * 100)}%، احتجنا ${r.batteryAh} أمبير·ساعة على جهد ${r.systemVoltage} فولت — أي ${r.batteriesCount} بطارية سعة ${c.batteryCapacity} أمبير·ساعة.`,
      `لتغطية الليل، انتقلنا للتخزين. بطارية ${s.batteryType === "lithium" ? "ليثيوم (DoD 80%)" : "رصاصي (DoD 50%)"}, ${s.autonomyDays} يوم استقلالية، وكفاءة ${Math.round(s.batteryEfficiency * 100)}% — كلها أدخلتنا في الحساب. الناتج: ${r.batteryAh} أمبير·ساعة عند ${r.systemVoltage} فولت. نغطيها بـ ${r.batteriesCount} بطارية سعة ${c.batteryCapacity} أمبير·ساعة.`,
      `التخزين الليلي: مع ${s.autonomyDays} يوم استقلالية، بطارية ${s.batteryType === "lithium" ? "ليثيوم بعمق تفريغ 80%" : "رصاصي بعمق تفريغ 50%"}, وكفاءة ${Math.round(s.batteryEfficiency * 100)}%، خرجنا بحاجة ${r.batteryAh} أمبير·ساعة على جهد ${r.systemVoltage} فولت — أي ${r.batteriesCount} بطارية، كل واحدة ${c.batteryCapacity} أمبير·ساعة.`,
      `الليل يحتاج مخزونًا. بطارية ${s.batteryType === "lithium" ? "ليثيوم بعمق تفريغ 80%" : "رصاصي بعمق تفريغ 50%"}, مع ${s.autonomyDays} يوم استقلالية وكفاءة ${Math.round(s.batteryEfficiency * 100)}%, أعطتنا ${r.batteryAh} أمبير·ساعة عند ${r.systemVoltage} فولت. هذا يعني ${r.batteriesCount} بطارية سعة ${c.batteryCapacity} أمبير·ساعة لكل منها.`,
    ]);

    /* ─── الفقرة 4: الانفرتر والتيار ─── */
    const inverterPower = formatInverterPower(r.inverterPower);
    const inverter = pick([
      `وأخيرًا الانفرتر: أعلى حمل متزامن ${r.maxSimultaneousLoad} واط، أضفنا له هامش أمان ${Math.round(s.inverterMargin * 100)}% وقسمناه على كفاءة ${Math.round(s.inverterEfficiency * 100)}%. الخرج المطلوب ${inverterPower} — والتيار عند ${r.systemVoltage} فولت سيكون ${r.systemCurrent} أمبير، فيكفي كابل ${r.cableSection}.`,
      `الانفرتر حُسب على أعلى حمل متزامن (${r.maxSimultaneousLoad} واط)، مع هامش ${Math.round(s.inverterMargin * 100)}% وكفاءة ${Math.round(s.inverterEfficiency * 100)}%. طلبنا ${inverterPower} — عند ${r.systemVoltage} فولت يعني ذلك تيار ${r.systemCurrent} أمبير، ويكفيه كابل ${r.cableSection}.`,
      `آخر خطوة: الانفرتر. أخذنا أعلى حمل متزامن (${r.maxSimultaneousLoad} واط)، أضفنا هامش ${Math.round(s.inverterMargin * 100)}%، قسمنا على كفاءة ${Math.round(s.inverterEfficiency * 100)}%. الناتج ${inverterPower}. تيار النظام عند ${r.systemVoltage} فولت = ${r.systemCurrent} أمبير، والكابل المناسب ${r.cableSection}.`,
      `الانفرتر: أعلى حمل متزامن ${r.maxSimultaneousLoad} واط، مع هامش أمان ${Math.round(s.inverterMargin * 100)}% وكفاءة ${Math.round(s.inverterEfficiency * 100)}% — ناتج ${inverterPower}. هذا يعني تيار ${r.systemCurrent} أمبير عند ${r.systemVoltage} فولت، فيكفي كابل ${r.cableSection}.`,
    ]);

    return [intro, panels, batteries, inverter];
  }

  /* ─── English ─── */
  const intro = pick([
    `The first step was daily consumption. We found ${r.totalEnergy} Wh — ${r.dayEnergy} Wh by day and ${r.nightEnergy} Wh at night. Everything below is built on this number.`,
    `We started with your daily load: ${r.totalEnergy} Wh. ${r.dayEnergy} Wh during the day, ${r.nightEnergy} Wh at night. This is our baseline.`,
    `Before any other calculation, we summed your devices' consumption: ${r.totalEnergy} Wh per day (${r.dayEnergy} Wh daytime, ${r.nightEnergy} Wh nighttime). Everything else depends on it.`,
  ]);

  const panels = pick([
    `To cover this from the sun, we divided the energy by ${s.peakSunHours} peak sun hours, applying ${Math.round(s.chargerEfficiency * 100)}% charger efficiency and a ${s.lossFactor} loss factor. That gives ${r.pvRequired} Wp — i.e. ${r.panelsCount} panels at ${c.panelPower}W each.`,
    `We needed to know how many panels suffice. Dividing by ${s.peakSunHours} sun hours and accounting for charger efficiency (${Math.round(s.chargerEfficiency * 100)}%) and loss (${s.lossFactor}) produced ${r.pvRequired} Wp — ${r.panelsCount} panels at ${c.panelPower}W.`,
    `Panels were sized against ${s.peakSunHours} peak sun hours, after charger efficiency (${Math.round(s.chargerEfficiency * 100)}%) and ${s.lossFactor} loss. Required: ${r.pvRequired} Wp, covered by ${r.panelsCount} × ${c.panelPower}W panels.`,
  ]);

  const batteries = pick([
    `Nighttime needs storage. With a ${s.batteryType === "lithium" ? "lithium battery at 80% DoD" : "lead-acid battery at 50% DoD"}, ${s.autonomyDays} autonomy day(s), and ${Math.round(s.batteryEfficiency * 100)}% efficiency, we need ${r.batteryAh} Ah at ${r.systemVoltage}V — ${r.batteriesCount} batteries of ${c.batteryCapacity}Ah each.`,
    `For the night, we turned to storage. A ${s.batteryType === "lithium" ? "lithium (80% DoD)" : "lead-acid (50% DoD)"} battery, ${s.autonomyDays} autonomy day(s), and ${Math.round(s.batteryEfficiency * 100)}% efficiency gave us ${r.batteryAh} Ah at ${r.systemVoltage}V — i.e. ${r.batteriesCount} × ${c.batteryCapacity}Ah.`,
    `Night storage: with ${s.autonomyDays} autonomy day(s), a ${s.batteryType === "lithium" ? "lithium battery at 80% DoD" : "lead-acid battery at 50% DoD"}, and ${Math.round(s.batteryEfficiency * 100)}% efficiency, we arrived at ${r.batteryAh} Ah at ${r.systemVoltage}V — ${r.batteriesCount} batteries of ${c.batteryCapacity}Ah each.`,
  ]);

  const inverterPower = formatInverterPower(r.inverterPower);
  const inverter = pick([
    `Finally the inverter: peak simultaneous load is ${r.maxSimultaneousLoad} W. Adding a ${Math.round(s.inverterMargin * 100)}% safety margin and dividing by ${Math.round(s.inverterEfficiency * 100)}% efficiency yields ${inverterPower}. System current at ${r.systemVoltage}V = ${r.systemCurrent} A, so a ${r.cableSection} cable suffices.`,
    `The inverter was sized on peak simultaneous load (${r.maxSimultaneousLoad} W), plus a ${Math.round(s.inverterMargin * 100)}% margin, divided by ${Math.round(s.inverterEfficiency * 100)}% efficiency. Required output: ${inverterPower}. At ${r.systemVoltage}V that's ${r.systemCurrent} A — ${r.cableSection} cable is enough.`,
    `Last step: inverter. Peak simultaneous load ${r.maxSimultaneousLoad} W, +${Math.round(s.inverterMargin * 100)}% margin, ÷${Math.round(s.inverterEfficiency * 100)}% efficiency = ${inverterPower}. Current at ${r.systemVoltage}V = ${r.systemCurrent} A, requiring ${r.cableSection} cable.`,
  ]);

  return [intro, panels, batteries, inverter];
}
