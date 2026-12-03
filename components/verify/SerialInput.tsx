"use client";

import { forwardRef, useImperativeHandle, useRef, ReactNode } from "react";
import { Clipboard, Barcode } from "@phosphor-icons/react";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onPaste?: () => void;
  placeholder?: string;
  disabled?: boolean;
  label: string;
  hint?: string;
  // 1. إضافة خاصية جديدة للعناصر المخصصة في نهاية الحقل
  endAdornment?: ReactNode;
};

export type SerialInputHandle = {
  focus: () => void;
};

const SerialInput = forwardRef<SerialInputHandle, Props>(function SerialInput(
  {
    value,
    onChange,
    onPaste,
    placeholder,
    disabled,
    label,
    hint,
    endAdornment,
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
  }));

  async function handlePasteClick() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(text.trim());
        onPaste?.();
        inputRef.current?.focus();
      }
    } catch {
      inputRef.current?.focus();
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="serial-input"
        className="text-body-sm font-medium text-qsolar-text-secondary"
      >
        {label}
      </label>

      <div className="flex items-stretch gap-2">
        {/* حاوية حقل الإدخال */}
        <div className="relative flex flex-1 items-center rounded-md border border-qsolar-border-strong bg-qsolar-surface px-3 transition-colors duration-200 focus-within:border-qsolar-orange focus-within:ring-2 focus-within:ring-qsolar-orange/30">
          {/* أيقونة الباركود الثابتة على اليسار */}
          <Barcode size={20} className="shrink-0 text-qsolar-muted ml-2" />

          <input
            ref={inputRef}
            id="serial-input"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="search"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder={placeholder}
            // إضافة padding لليمين لضمان عدم تداخل النص مع الزر المخصص
            className="h-12 w-full bg-transparent pr-10 pl-2 text-body text-qsolar-text placeholder:text-qsolar-muted focus:outline-none disabled:opacity-40"
          />

          {/* 2. عرض العنصر المخصص (زر الماسح) إذا تم تمريره */}
          {endAdornment && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              {endAdornment}
            </div>
          )}
        </div>

        {/* زر اللصق الخارجي */}
        <button
          type="button"
          onClick={handlePasteClick}
          disabled={disabled}
          aria-label="لصق من الحافظة"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-qsolar-border-strong bg-qsolar-surface text-qsolar-text-secondary transition-colors duration-200 ease-ios hover:bg-qsolar-surface-2 active:scale-95 disabled:opacity-40 touch-manipulation"
        >
          <Clipboard size={20} />
        </button>
      </div>

      {hint && <p className="text-caption text-qsolar-muted">{hint}</p>}
    </div>
  );
});

export default SerialInput;
