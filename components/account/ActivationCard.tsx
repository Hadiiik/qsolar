"use client";

import { Copy, Key } from "@phosphor-icons/react";

interface Props {
  code: string;
  activatedAt?: string;
  onCopy: () => void;
  onActivate: () => void;
}

export function ActivationCard({
  code,
  activatedAt,
  onCopy,
  onActivate,
}: Props) {
  return (
    <div className="rounded-lg bg-qsolar-surface border border-qsolar-border p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Key size={16} weight="fill" className="text-qsolar-orange" />
        <span className="text-caption text-qsolar-text-secondary">
          كود التفعيل
        </span>
      </div>

      <div
        className="flex items-center gap-2 rounded-md bg-qsolar-bg
                      border border-qsolar-border px-3 py-2.5"
      >
        <span
          className="flex-1 font-mono text-body text-qsolar-text
                         tracking-wider tabular-nums truncate"
          dir="ltr"
        >
          {code}
        </span>
        <button
          type="button"
          onClick={onCopy}
          aria-label="نسخ الكود"
          className="w-9 h-9 flex items-center justify-center rounded-md
                     bg-white/5 active:bg-white/8 transition-colors duration-150
                     focus-visible:ring-2 focus-visible:ring-qsolar-orange
                     focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                     touch-manipulation"
        >
          <Copy size={16} weight="bold" className="text-qsolar-text" />
        </button>
      </div>

      {activatedAt && (
        <p className="text-caption text-qsolar-muted">
          آخر تفعيل: {activatedAt}
        </p>
      )}

      <button
        type="button"
        onClick={onActivate}
        className="w-full h-11 rounded-md bg-qsolar-orange text-qsolar-bg
                   font-semibold text-body-sm
                   active:scale-[0.98] transition-transform duration-150
                   focus-visible:ring-2 focus-visible:ring-qsolar-orange
                   focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                   touch-manipulation"
      >
        تفعيل نسخة جديدة
      </button>
    </div>
  );
}
