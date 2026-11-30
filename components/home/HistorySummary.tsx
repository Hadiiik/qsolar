"use client";

import { useRouter } from "next/navigation";
import { ClockCounterClockwise, ArrowLeft } from "@phosphor-icons/react";

export function HistorySummary() {
  const router = useRouter();

  // TODO: قراءة حقيقية من IndexedDB لاحقاً
  const count = 0;

  return (
    <section className="space-y-2">
      <h2 className="text-caption text-qsolar-text-secondary font-medium">
        السجل
      </h2>
      <button
        type="button"
        onClick={() => router.push("/main/history")}
        className="w-full text-start rounded-lg bg-qsolar-surface
                   border border-qsolar-border p-4
                   flex items-center gap-3
                   active:scale-[0.99] transition-transform duration-150
                   focus-visible:ring-2 focus-visible:ring-qsolar-orange
                   focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                   touch-manipulation"
      >
        <div
          className="w-9 h-9 rounded-md bg-white/5
                        flex items-center justify-center shrink-0"
        >
          <ClockCounterClockwise
            size={18}
            weight="duotone"
            className="text-qsolar-text-secondary"
          />
        </div>
        <div className="flex-1">
          <p className="text-body text-qsolar-text font-medium">
            {count > 0 ? `${count} عملية هذا الأسبوع` : "لا توجد عمليات بعد"}
          </p>
          <p className="text-caption text-qsolar-muted">
            {count > 0 ? "افتح السجل الكامل" : "ستظهر هنا آخر حساباتك"}
          </p>
        </div>
        <ArrowLeft
          size={16}
          weight="bold"
          className="text-qsolar-muted shrink-0"
        />
      </button>
    </section>
  );
}
