"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ClockCounterClockwise,
  ArrowLeft,
  Spinner,
  ShieldCheck,
  SolarPanel,
  BatteryCharging,
  Plug,
} from "@phosphor-icons/react";
import {
  getVerificationHistory,
  getDesignHistory,
  getChargeHistory,
  getCableHistory,
} from "@/lib/db";

// دالة لتنسيق الوقت بشكل نسبي
function timeAgo(timestamp: number) {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "الآن";
  if (minutes < 60) return `منذ ${minutes} د`;
  if (hours < 24) return `منذ ${hours} س`;
  return `منذ ${days} يوم`;
}

// دالة لاستخراج العنوان والنتيجة والشرح حسب نوع العملية
function getOperationDisplay(record: any) {
  switch (record.type) {
    case "verify":
      return {
        title: "فحص لوح شمسي",
        icon: ShieldCheck,
        color: "text-qsolar-orange",
        mainResult: record.model || "غير معروف",
        subText:
          record.status === "success" ? "لوح أصلي" : "لم يتم العثور عليه",
      };
    case "design":
      return {
        title: "تصميم نظام شمسي",
        icon: SolarPanel,
        color: "text-qsolar-blue",
        mainResult: `${record.outputs?.estimatedPV || 0} W`,
        subText: `ألواح ${record.outputs?.recPanel || 0}Wp • نظام ${record.outputs?.recVoltage || 0}V`,
      };
    case "charge":
      return {
        title: "حساب وقت شحن",
        icon: BatteryCharging,
        color: "text-qsolar-green",
        mainResult: record.outputs?.timeString || "--",
        subText: `بطارية ${record.inputs?.capacity || 0}Ah @ ${record.inputs?.voltage || 0}V`,
      };
    case "cable":
      return {
        title: "حساب مقطع كابل",
        icon: Plug,
        color: "text-qsolar-yellow",
        mainResult: `${record.outputs?.recommendedArea || 0} mm²`,
        subText: `تيار ${record.inputs?.current || 0}A • مسافة ${record.inputs?.distance || 0}m`,
      };
    default:
      return {
        title: "عملية",
        icon: ClockCounterClockwise,
        color: "text-qsolar-muted",
        mainResult: "--",
        subText: "",
      };
  }
}

export function HistorySummary() {
  const router = useRouter();
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    async function fetchHistory() {
      try {
        const [verifications, designs, charges, cables] = await Promise.all([
          getVerificationHistory(),
          getDesignHistory(),
          getChargeHistory(),
          getCableHistory(),
        ]);

        if (!isActive) return;

        const allRecords = [
          ...verifications.map((r) => ({ ...r, type: "verify" })),
          ...designs.map((r) => ({ ...r, type: "design" })),
          ...charges.map((r) => ({ ...r, type: "charge" })),
          ...cables.map((r) => ({ ...r, type: "cable" })),
        ].sort((a, b) => b.createdAt - a.createdAt);

        setRecords(allRecords.slice(0, 5));
      } catch (error) {
        console.error("Failed to load history summary:", error);
      } finally {
        if (isActive) setLoading(false);
      }
    }

    fetchHistory();

    return () => {
      isActive = false;
    };
  }, []);

  const recentCount = useMemo(() => {
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return records.filter((r) => r.createdAt >= oneWeekAgo).length;
  }, [records]);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-caption text-qsolar-text-secondary font-medium">
          السجل
        </h2>
        {records.length > 0 && (
          <button
            onClick={() => router.push("/main/history")}
            className="text-[11px] font-semibold text-qsolar-orange hover:underline"
          >
            عرض الكل
          </button>
        )}
      </div>

      {/* زر الانتقال للسجل الكامل */}
      <button
        type="button"
        onClick={() => router.push("/main/history")}
        disabled={loading}
        className="w-full text-start rounded-lg bg-qsolar-surface
                   border border-qsolar-border p-4
                   flex items-center gap-3
                   active:scale-[0.99] transition-transform duration-150
                   focus-visible:ring-2 focus-visible:ring-qsolar-orange
                   focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                   touch-manipulation disabled:opacity-70"
      >
        <div className="w-9 h-9 rounded-md bg-white/5 flex items-center justify-center shrink-0">
          {loading ? (
            <Spinner
              size={18}
              className="animate-spin text-qsolar-text-secondary"
            />
          ) : (
            <ClockCounterClockwise
              size={18}
              weight="duotone"
              className="text-qsolar-text-secondary"
            />
          )}
        </div>
        <div className="flex-1">
          <p className="text-body text-qsolar-text font-medium">
            {loading
              ? "جاري التحميل..."
              : recentCount > 0
                ? `${recentCount} عملية هذا الأسبوع`
                : "لا توجد عمليات حديثة"}
          </p>
          <p className="text-caption text-qsolar-muted line-clamp-1">
            {loading
              ? "يرجى الانتظار قليلاً"
              : "افتح السجل الكامل لعرض التفاصيل"}
          </p>
        </div>
        <ArrowLeft
          size={16}
          weight="bold"
          className="text-qsolar-muted shrink-0"
        />
      </button>

      {/* قائمة آخر 5 عمليات */}
      {!loading && records.length > 0 && (
        <div className="rounded-lg border border-qsolar-border bg-qsolar-surface overflow-hidden divide-y divide-qsolar-border/50">
          {records.map((record, idx) => {
            const display = getOperationDisplay(record);
            const Icon = display.icon;

            return (
              <div
                key={idx}
                className="flex items-center gap-3 p-3 hover:bg-qsolar-surface-2/50 transition-colors"
              >
                {/* الأيقونة */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center bg-qsolar-bg border border-qsolar-border/50 shrink-0 ${display.color}`}
                >
                  <Icon size={16} weight="duotone" />
                </div>

                {/* التفاصيل */}
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-medium text-qsolar-text truncate">
                      {display.title}
                    </span>
                    <span className="text-[10px] text-qsolar-muted shrink-0 mr-2">
                      {timeAgo(record.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    {/* النتيجة النهائية بخط بارز */}
                    <span
                      className={`text-sm font-bold tabular-nums truncate ${display.color}`}
                    >
                      {display.mainResult}
                    </span>
                    {/* الشرح المقتضب */}
                    <span className="text-[10px] text-qsolar-muted truncate">
                      {display.subText}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
