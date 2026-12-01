"use client";

import { useState } from "react";
import { X } from "@phosphor-icons/react";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (code: string) => void;
}

export function ActivationSheet({ open, onClose, onSubmit }: Props) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  function handleSubmit() {
    const trimmed = value.trim();
    if (trimmed.length < 8) {
      setError("الكود قصير جداً");
      return;
    }
    onSubmit(trimmed);
    setValue("");
    setError("");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-xl bg-qsolar-surface-2
                   border-t border-x border-qsolar-border-strong
                   p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-h3 text-qsolar-text">تفعيل نسخة جديدة</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 flex items-center justify-center rounded-md
                       active:bg-white/5 touch-manipulation"
          >
            <X size={18} weight="bold" className="text-qsolar-muted" />
          </button>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="activation-code"
            className="text-caption text-qsolar-text-secondary"
          >
            أدخل كود التفعيل
          </label>
          <input
            id="activation-code"
            type="text"
            inputMode="text"
            autoComplete="off"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
            placeholder="QSOL-XXXX-XXXX"
            dir="ltr"
            className="w-full h-12 rounded-md bg-qsolar-bg
                       border border-qsolar-border px-4
                       text-body text-qsolar-text font-mono tabular-nums
                       placeholder:text-qsolar-muted
                       focus:outline-none focus:border-qsolar-orange
                       focus:ring-2 focus:ring-qsolar-orange/30
                       touch-manipulation"
          />
          {error && <p className="text-caption text-qsolar-red">{error}</p>}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-12 rounded-md bg-white/5 text-qsolar-text
                       active:scale-[0.98] transition-transform duration-150
                       focus-visible:ring-2 focus-visible:ring-qsolar-orange
                       touch-manipulation"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 h-12 rounded-md bg-qsolar-orange text-qsolar-bg font-semibold
                       active:scale-[0.98] transition-transform duration-150
                       focus-visible:ring-2 focus-visible:ring-qsolar-orange
                       touch-manipulation"
          >
            تفعيل
          </button>
        </div>
      </div>
    </div>
  );
}
