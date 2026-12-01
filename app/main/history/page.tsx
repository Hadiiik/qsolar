"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ShieldCheck,
  SolarPanel,
  BatteryCharging,
  Plug,
  Clock,
  Trash,
  CaretDown,
} from "@phosphor-icons/react";
import {
  getVerificationHistory,
  getDesignHistory,
  getChargeHistory,
  getCableHistory,
  clearVerificationHistory,
  clearDesignHistory,
  clearChargeHistory,
  clearCableHistory,
} from "@/lib/db";

type FilterType = "all" | "verify" | "design" | "charge" | "cable";
type HistoryItem = {
  id?: number;
  type: FilterType;
  createdAt: number;
  data: any;
};

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("ar-u-nu-latn", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).format(new Date(timestamp));
}

const num = (v: unknown, suffix = "") =>
  v === undefined || v === null ? "—" : `${v}${suffix}`;
const numInteger = (v: unknown, suffix = "") =>
  v === undefined || v === null ? "—" : `${Math.round(Number(v))}${suffix}`;

// ===== مواصفات كاملة لكل نوع =====
function getSpecs(item: HistoryItem): Array<[string, string]> {
  const d = item.data;
  switch (item.type) {
    case "verify":
      return [
        ["الماركة", num(d.brand)],
        ["الرقم التسلسلي", num(d.serial)],
        ["الطراز", num(d.model)],
        ["الحالة", d.status === "success" ? "أصلي" : "غير موجود"],
        ["الاستطاعة القصوى", num(d.specs?.pmax, " W")],
        ["جهد الدائرة المفتوحة", num(d.specs?.voc, " V")],
        ["تيار القصر", num(d.specs?.isc, " A")],
        ["جهد Pmax", num(d.specs?.vmp, " V")],
        ["تيار Pmax", num(d.specs?.imp, " A")],
      ];
    case "design":
      return [
        ["الاستطاعة المقدرة", numInteger(d.outputs?.estimatedPV, " W")],
        ["اللوح الموصى به", numInteger(d.outputs?.recPanel, " Wp")],
        ["جهد النظام", num(d.outputs?.recVoltage, " V")],
        ["عدد الألواح", num(d.inputs?.devices?.length)],
      ];
    case "charge":
      return [
        ["الوقت التقديري", num(d.outputs?.timeString)],
        ["جهد البطارية", num(d.inputs?.voltage, " V")],
        ["السعة", num(d.inputs?.capacity, " Ah")],
        ["من %", num(d.inputs?.currentPct)],
        ["إلى %", num(d.inputs?.targetPct)],
        ["تيار BMS الأقصى", num(d.inputs?.bmsMax, " A")],
        ["تيار الانفرتر الأقصى", num(d.inputs?.invMaxCurr, " A")],
        ["قدرة الانفرتر", num(d.inputs?.invMaxPow, " W")],
        ["الكفاءة", num(d.inputs?.efficiency, " %")],
      ];
    case "cable":
      return [
        ["المقطع الموصى به", num(d.outputs?.recommendedArea, " mm²")],
        ["التيار", num(d.inputs?.current, " A")],
        ["المسافة", num(d.inputs?.distance, " m")],
        ["الجهد", num(d.inputs?.voltage, " V")],
        ["المادة", d.inputs?.material === "copper" ? "نحاس" : "ألمنيوم"],
        ["درجة الحرارة", num(d.inputs?.temp, " °C")],
        ["نسبة الهبوط", num(d.inputs?.dropPercent, " %")],
      ];
    default:
      return [];
  }
}

function getMeta(item: HistoryItem) {
  switch (item.type) {
    case "verify":
      return {
        title: "فحص لوح شمسي",
        icon: ShieldCheck,
        color: "text-qsolar-orange",
        bgColor: "bg-qsolar-orange/10",
        mainResult: item.data.model || "—",
        subText: "الطراز",
        details: `SN: ${item.data.serial ?? "—"}`,
      };
    case "design":
      return {
        title: "تصميم نظام",
        icon: SolarPanel,
        color: "text-qsolar-blue",
        bgColor: "bg-qsolar-blue/10",
        mainResult: num(item.data.outputs?.estimatedPV, " W"),
        subText: "الاستطاعة المقدرة",
        details: `${num(item.data.outputs?.recPanel)}Wp • ${num(item.data.outputs?.recVoltage)}V`,
      };
    case "charge":
      return {
        title: "وقت شحن بطارية",
        icon: BatteryCharging,
        color: "text-qsolar-green",
        bgColor: "bg-qsolar-green/10",
        mainResult: item.data.outputs?.timeString || "—",
        subText: "الوقت التقديري",
        details: `${num(item.data.inputs?.capacity)}Ah @ ${num(item.data.inputs?.voltage)}V`,
      };
    case "cable":
      return {
        title: "حساب مقطع كابل",
        icon: Plug,
        color: "text-qsolar-yellow",
        bgColor: "bg-qsolar-yellow/10",
        mainResult: num(item.data.outputs?.recommendedArea, " mm²"),
        subText: "المقطع الموصى به",
        details: `${num(item.data.inputs?.current)}A • ${num(item.data.inputs?.distance)}m`,
      };
    default:
      return {
        title: "عملية",
        icon: Clock,
        color: "text-qsolar-muted",
        bgColor: "bg-qsolar-surface-2",
        mainResult: "—",
        subText: "",
        details: "",
      };
  }
}

export default function HistoryPage() {
  const router = useRouter();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [v, d, c, k] = await Promise.all([
          getVerificationHistory(),
          getDesignHistory(),
          getChargeHistory(),
          getCableHistory(),
        ]);
        if (!active) return;
        const all: HistoryItem[] = [
          ...v.map((r) => ({
            id: r.id,
            type: "verify" as const,
            createdAt: r.createdAt,
            data: r,
          })),
          ...d.map((r) => ({
            id: r.id,
            type: "design" as const,
            createdAt: r.createdAt,
            data: r,
          })),
          ...c.map((r) => ({
            id: r.id,
            type: "charge" as const,
            createdAt: r.createdAt,
            data: r,
          })),
          ...k.map((r) => ({
            id: r.id,
            type: "cable" as const,
            createdAt: r.createdAt,
            data: r,
          })),
        ].sort((a, b) => b.createdAt - a.createdAt);
        setItems(all);
      } catch (e) {
        console.error(e);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.type === filter)),
    [items, filter],
  );

  async function handleClearAll() {
    // لا alert/confirm (قسم 16.14) — نستخدم Toast + Bottom sheet لاحقاً.
    // مؤقتاً: نمسح مباشرة (أضف تأكيداً لاحقاً)
    setLoading(true);
    await Promise.all([
      clearVerificationHistory(),
      clearDesignHistory(),
      clearChargeHistory(),
      clearCableHistory(),
    ]);
    setItems([]);
    setLoading(false);
  }

  return (
    <div className="h-dvh flex flex-col bg-qsolar-bg">
      {/* Header */}
      <header className="shrink-0 px-6 pt-[calc(env(safe-area-inset-top)+1rem)] pb-3 bg-qsolar-bg/90 backdrop-blur-md z-10 border-b border-qsolar-border/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="رجوع"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-qsolar-surface border border-qsolar-border active:scale-95 transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-qsolar-orange focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg touch-manipulation"
            >
              <ArrowRight size={20} weight="bold" />
            </button>
            <h1 className="text-h2 font-bold text-qsolar-text">السجل</h1>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              aria-label="مسح السجل"
              className="w-10 h-10 flex items-center justify-center rounded-full text-qsolar-red active:scale-95 transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-qsolar-red focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg touch-manipulation"
            >
              <Trash size={20} weight="bold" />
            </button>
          )}
        </div>

        {/* Filter chips — قائمة أفقية ≤ 4 عناصر؟ عندنا 5 → max-h + overflow */}
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {(
            [
              ["all", "الكل"],
              ["verify", "فحص ألواح"],
              ["design", "تصميم"],
              ["charge", "شحن"],
              ["cable", "كابلات"],
            ] as const
          ).map(([key, label]) => (
            <FilterChip
              key={key}
              label={label}
              active={filter === key}
              onClick={() => setFilter(key)}
            />
          ))}
        </div>
      </header>

      <main
        data-scroll-area
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+6rem)] pt-4"
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 gap-3 text-qsolar-muted">
            <div className="w-6 h-6 border-2 border-qsolar-orange border-t-transparent rounded-full animate-spin" />
            <span className="text-body-sm">جاري تحميل السجل...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-qsolar-surface flex items-center justify-center">
              <Clock size={32} weight="duotone" className="text-qsolar-muted" />
            </div>
            <div>
              <p className="text-body font-medium text-qsolar-text">
                لا توجد سجلات
              </p>
              <p className="text-caption text-qsolar-muted mt-1">
                العمليات التي تقوم بها ستظهر هنا.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((item) => (
              <HistoryCard key={`${item.type}-${item.id}`} item={item} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

// ===== Sub-components =====

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 px-4 py-1.5 rounded-full text-body-sm font-semibold transition-colors duration-200 active:scale-95 focus-visible:ring-2 focus-visible:ring-qsolar-orange focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg touch-manipulation ${
        active
          ? "bg-qsolar-orange text-qsolar-bg"
          : "bg-qsolar-surface-2 text-qsolar-muted border border-qsolar-border/50"
      }`}
    >
      {label}
    </button>
  );
}

function HistoryCard({ item }: { item: HistoryItem }) {
  const meta = getMeta(item);
  const Icon = meta.icon;
  const specs = getSpecs(item);

  return (
    <details className="group bg-qsolar-surface border border-qsolar-border rounded-xl open:border-qsolar-border-strong transition-colors duration-200">
      {/* ===== الرأس (الحجم الحالي) ===== */}
      <summary
        className="list-none cursor-pointer select-none p-4
                   [&::-webkit-details-marker]:hidden
                   focus-visible:outline-none focus-visible:ring-2
                   focus-visible:ring-qsolar-orange focus-visible:ring-offset-2
                   focus-visible:ring-offset-qsolar-bg rounded-xl
                   touch-manipulation"
      >
        {/* Top Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${meta.bgColor} ${meta.color}`}
            >
              <Icon size={18} weight="fill" />
            </div>
            <span className="text-body-sm font-medium text-qsolar-text">
              {meta.title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-caption text-qsolar-muted tabular-nums">
              {formatDate(item.createdAt)}
            </span>
            <CaretDown
              size={14}
              weight="bold"
              className="text-qsolar-muted transition-transform duration-200 group-open:rotate-180"
            />
          </div>
        </div>

        {/* Middle Row (Hero) */}
        <div className="flex items-baseline justify-between mt-2">
          <div className="flex flex-col">
            <span className={`text-h2 font-bold tabular-nums ${meta.color}`}>
              {meta.mainResult}
            </span>
            <span className="text-caption text-qsolar-muted">
              {meta.subText}
            </span>
          </div>
          <span
            className="text-body-sm text-qsolar-text-secondary font-mono tabular-nums"
            dir="ltr"
          >
            {meta.details}
          </span>
        </div>
      </summary>

      {/* ===== الجسم (تفاصيل كاملة عند الفتح) ===== */}
      {specs.length > 0 && (
        <div className="px-4 pb-4 pt-1 border-t border-qsolar-border/50">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {specs.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5 min-w-0">
                <dt className="text-caption text-qsolar-text-secondary">
                  {label}
                </dt>
                <dd className="text-body-sm font-semibold text-qsolar-text tabular-nums truncate">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </details>
  );
}
