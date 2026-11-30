"use client";

import {
  CaretDown,
  WarningCircle,
  Wrench,
  Lightbulb,
  ShieldCheck,
} from "@phosphor-icons/react";
import { brandConfig } from "@/lib/guide/data";
import type { ErrorWithBrand } from "@/lib/guide/types";

interface Props {
  error: ErrorWithBrand;
  /** مفتوح افتراضياً؟ (نمرّر true فقط عند عنصر واحد) */
  defaultOpen?: boolean;
}

export function ErrorCard({ error, defaultOpen = false }: Props) {
  const brand = brandConfig[error.brand];

  return (
    <details
      open={defaultOpen}
      className="group bg-qsolar-surface border border-qsolar-border rounded-lg
                 open:border-qsolar-border-strong transition-colors duration-200"
    >
      {/* ===== Header (Collapsed view) ===== */}
      <summary
        className="list-none cursor-pointer select-none
                   p-4 flex items-start gap-3
                   [&::-webkit-details-marker]:hidden
                   focus-visible:outline-none
                   focus-visible:ring-2 focus-visible:ring-qsolar-orange
                   focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                   rounded-lg
                   touch-manipulation"
      >
        {/* أيقونة الحالة */}
        <div
          className="shrink-0 mt-0.5 w-9 h-9 rounded-full
                        bg-qsolar-yellow/15 ring-1 ring-qsolar-yellow/30
                        flex items-center justify-center"
        >
          <WarningCircle
            size={18}
            weight="fill"
            className="text-qsolar-yellow"
          />
        </div>

        {/* المحتوى */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-h3 text-qsolar-orange tabular-nums">
              {error.code}
            </span>
            <span
              className="px-2 py-0.5 rounded-full bg-qsolar-orange/15
                             text-qsolar-orange text-caption font-medium"
            >
              {brand.name}
            </span>
          </div>
          <p className="text-body-sm text-qsolar-text-secondary line-clamp-1">
            {error.description}
          </p>
        </div>

        {/* سهم الطي */}
        <CaretDown
          size={18}
          weight="bold"
          className="shrink-0 mt-1.5 text-qsolar-muted
                     transition-transform duration-200
                     group-open:rotate-180"
        />
      </summary>

      {/* ===== Expanded Body ===== */}
      <div className="px-4 pb-4 space-y-3 border-t border-qsolar-border/50 pt-3">
        {/* الوصف الكامل */}
        <div className="flex items-start gap-2">
          <WarningCircle
            size={16}
            weight="fill"
            className="text-qsolar-yellow shrink-0 mt-0.5"
          />
          <p className="text-body text-qsolar-text leading-relaxed">
            {error.description}
          </p>
        </div>

        {/* الحل */}
        <div className="rounded-md   p-3 space-y-1.5">
          <div className="flex items-center gap-2">
            <Wrench size={14} weight="fill" className="text-qsolar-green" />
            <h4 className="text-caption font-semibold text-qsolar-green">
              الحل المقترح
            </h4>
          </div>
          <p className="text-body-sm text-qsolar-text leading-relaxed">
            {error.solution}
          </p>
        </div>

        {/* النصيحة */}
        {error.tip && (
          <div className="rounded-md bg-qsolar-blue/10 border border-qsolar-blue/30 p-3 space-y-1.5">
            <div className="flex items-center gap-2">
              <Lightbulb size={14} weight="fill" className="text-qsolar-blue" />
              <h4 className="text-caption font-semibold text-qsolar-blue">
                نصيحة
              </h4>
            </div>
            <p className="text-body-sm text-qsolar-text-secondary leading-relaxed">
              {error.tip}
            </p>
          </div>
        )}
      </div>
    </details>
  );
}
