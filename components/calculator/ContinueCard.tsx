"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowClockwise,
  SolarPanel,
  type Icon,
} from "@phosphor-icons/react";
import { Ruler, BatteryCharging, SquaresFour } from "@phosphor-icons/react";
import type { Tool } from "@/lib/calculator/tools";

const ICONS: Record<string, Icon> = {
  Ruler,
  BatteryCharging,
  SolarPanel,
  SquaresFour,
};

interface Props {
  tool: Tool;
  isResume: boolean;
  /** ترتيب الأداة في القائمة (01, 02, ...) */
  index: number;
}

export function ContinueCard({ tool, isResume, index }: Props) {
  const router = useRouter();
  const Icon = ICONS[tool.icon] ?? SolarPanel;
  const stepNumber = String(index + 1).padStart(2, "0");

  return (
    <button
      type="button"
      onClick={() => {
        window.localStorage.setItem("qsolar.calculator.last-tool", tool.id);
        router.push(tool.href);
      }}
      className="w-full text-start rounded-xl relative overflow-hidden
                 bg-qsolar-surface border border-qsolar-border
                 active:scale-[0.99] transition-transform duration-150
                 focus-visible:ring-2 focus-visible:ring-qsolar-orange
                 focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                 touch-manipulation"
    >
      <div className="p-5 flex items-start gap-4">
        {/* الرقم الكبير — عمود رأسي */}
        <div className="shrink-0 flex flex-col items-center gap-2 pt-0.5">
          <span
            className="font-mono font-bold text-qsolar-orange/30
                       text-[44px] leading-none tabular-nums select-none"
            aria-hidden
          >
            {stepNumber}
          </span>
          <div
            className="w-10 h-10 rounded-md bg-qsolar-orange/10
                          flex items-center justify-center"
          >
            <Icon size={20} weight="duotone" className="text-qsolar-orange" />
          </div>
        </div>

        {/* المحتوى */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Badge الحالة */}
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
                       bg-qsolar-orange/15 text-qsolar-orange
                       text-caption font-semibold"
          >
            {isResume ? (
              <>
                <ArrowClockwise size={12} weight="bold" />
                متابعة
              </>
            ) : (
              <>
                <SolarPanel size={12} weight="bold" />
                ابدأ هنا
              </>
            )}
          </span>

          {/* العنوان والوصف */}
          <div className="space-y-1">
            <h3 className="text-h2 text-qsolar-text">{tool.title}</h3>
            <p className="text-body-sm text-qsolar-text-secondary leading-relaxed">
              {tool.description}
            </p>
          </div>

          {/* CTA */}
          <div
            className="flex items-center gap-1.5 text-qsolar-orange
                          text-body-sm font-semibold pt-1"
          >
            <span>{isResume ? "أكمل من حيث توقفت" : "افتح الأداة"}</span>
            <ArrowLeft size={16} weight="bold" />
          </div>
        </div>
      </div>
    </button>
  );
}
