"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  ChartLine,
  Plug,
  SlidersHorizontal,
  SolarPanel,
} from "@phosphor-icons/react";
import {
  ComponentSettings,
  DEFAULT_COMPONENTS,
  DEFAULT_SYSTEM,
  DesignResult,
  Device,
  SystemSettings,
  calculateDesign,
  uid,
} from "@/lib/designer";
import { DeviceStep } from "./DeviceStep";
import { SettingsStep } from "./SettingsStep";
import { ComponentsStep } from "./ComponentsStep";
import { ResultsStep } from "./ResultsStep";

type Lang = "ar" | "en";
const STORAGE_KEY = "qsolar.designer.v1";

interface PersistedState {
  devices: Device[];
  system: SystemSettings;
  components: ComponentSettings;
  result: DesignResult | null;
  step: number;
}

const DEFAULT_STATE: PersistedState = {
  devices: [],
  system: DEFAULT_SYSTEM,
  components: DEFAULT_COMPONENTS,
  result: null,
  step: 0,
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const p = JSON.parse(raw);
    return {
      devices: Array.isArray(p.devices) ? p.devices : [],
      system: { ...DEFAULT_SYSTEM, ...p.system },
      components: { ...DEFAULT_COMPONENTS, ...p.components },
      result: p.result ?? null,
      step: Math.min(Math.max(p.step ?? 0, 0), 3),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function useLanguage(): Lang {
  const [lang, setLang] = useState<Lang>("ar");
  useEffect(() => {
    const stored =
      localStorage.getItem("qsolar.lang") ||
      localStorage.getItem("designer_lang");
    setLang(stored === "en" ? "en" : "ar");
  }, []);
  return lang;
}

export function DesignerClient() {
  const lang = useLanguage();
  const dir = lang === "ar" ? "rtl" : "ltr";
  const [state, setState] = useState<PersistedState | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);
  useEffect(() => {
    if (state) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  if (!state) return <div className="h-dvh bg-qsolar-bg" />;

  const update = <K extends keyof PersistedState>(k: K, v: PersistedState[K]) =>
    setState((s) => (s ? { ...s, [k]: v } : s));
  const goTo = (step: number) => update("step", Math.min(Math.max(step, 0), 3));

  const recalc = () => {
    const result = calculateDesign(
      state.devices,
      state.system,
      state.components,
    );
    setState((s) => (s ? { ...s, result, step: 3 } : s));
  };

  const saveToHistory = () => {
    if (!state.result) return;
    try {
      const key = "qsolar.designer.history";
      const history = JSON.parse(localStorage.getItem(key) || "[]");
      history.unshift({
        id: uid(),
        createdAt: new Date().toISOString(),
        devices: state.devices,
        system: state.system,
        components: state.components,
        result: state.result,
      });
      localStorage.setItem(key, JSON.stringify(history.slice(0, 50)));
      setToast(lang === "ar" ? "تم الحفظ في السجل" : "Saved to history");
    } catch {
      setToast(lang === "ar" ? "فشل الحفظ" : "Save failed");
    }
  };

  const steps = [
    { ar: "الأجهزة", en: "Devices", Icon: Plug },
    { ar: "الإعدادات", en: "Settings", Icon: SlidersHorizontal },
    { ar: "المكونات", en: "Components", Icon: SolarPanel },
    { ar: "النتائج", en: "Results", Icon: ChartLine },
  ];

  return (
    <MotionConfig reducedMotion="user">
      {/* الحاوية الرئيسية مقيدة بارتفاع الشاشة */}
      <div
        dir={dir}
        className="h-dvh flex flex-col bg-qsolar-bg text-qsolar-text overflow-hidden"
      >
        <div className="mx-auto w-full max-w-md flex-1 flex flex-col min-h-0 pt-[env(safe-area-inset-top)]">
          {/* StepNav ثابت أعلى */}
          <nav className="shrink-0 grid grid-cols-4 gap-1 p-1.5 mx-4 my-2 bg-qsolar-surface-2 border border-qsolar-border rounded-lg">
            {" "}
            {steps.map((s, i) => {
              const active = state.step === i;
              const Icon = s.Icon;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  className="relative flex flex-col items-center gap-1 py-2 rounded-md touch-manipulation min-h-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg"
                >
                  {active && (
                    <motion.span
                      layoutId="step-pill"
                      className="absolute inset-0 rounded-md bg-qsolar-orange/15"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                  <Icon
                    size={20}
                    weight={active ? "fill" : "regular"}
                    className={`relative z-10 ${active ? "text-qsolar-orange" : "text-qsolar-muted"}`}
                  />
                  <span
                    className={`relative z-10 text-[11px] font-medium leading-none ${active ? "text-qsolar-orange" : "text-qsolar-muted"}`}
                  >
                    {lang === "ar" ? s.ar : s.en}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* منطقة التمرير المخصصة */}
          <div
            data-scroll-area
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pb-24"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={state.step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {state.step === 0 && (
                  <DeviceStep
                    devices={state.devices}
                    onChange={(v) => update("devices", v)}
                    onNext={() => goTo(1)}
                    lang={lang}
                  />
                )}
                {state.step === 1 && (
                  <SettingsStep
                    system={state.system}
                    onChange={(v) => update("system", v)}
                    onNext={() => goTo(2)}
                    onBack={() => goTo(0)}
                    lang={lang}
                  />
                )}
                {state.step === 2 && (
                  <ComponentsStep
                    components={state.components}
                    devices={state.devices}
                    system={state.system}
                    onChange={(v) => update("components", v)}
                    onCalculate={recalc}
                    onBack={() => goTo(1)}
                    lang={lang}
                  />
                )}
                {state.step === 3 && (
                  <ResultsStep
                    result={state.result}
                    components={state.components}
                    system={state.system}
                    onEdit={() => goTo(0)}
                    onSave={saveToHistory}
                    lang={lang}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {toast && (
          <div className="fixed bottom-24 inset-x-0 flex justify-center px-4 pointer-events-none z-50">
            <div className="rounded-full bg-qsolar-surface-2 border border-qsolar-border-strong px-4 py-2 text-[13px] text-qsolar-text shadow-lg">
              {toast}
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
