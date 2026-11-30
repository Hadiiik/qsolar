"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { MagnifyingGlass, Barcode } from "@phosphor-icons/react";
import { getSuggestions } from "@/lib/guide/search";
import type { BrandFilter } from "@/lib/guide/types";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  brand: BrandFilter;
}

export function ErrorSearch({ value, onChange, onSubmit, brand }: Props) {
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(
    () => getSuggestions(value, brand),
    [value, brand],
  );

  const showSuggestions = focused && suggestions.length > 0 && value.trim();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="space-y-2" ref={wrapperRef}>
      <label
        htmlFor="error-code"
        className="text-caption text-qsolar-text-secondary"
      >
        أدخل رمز الخطأ
      </label>

      <div className="relative">
        <div
          className="flex items-center gap-3 h-12 bg-qsolar-bg border rounded-md px-4
                     transition-colors duration-150
                     focus-within:border-qsolar-orange focus-within:ring-2 focus-within:ring-qsolar-orange/30"
          style={{ borderColor: "rgba(255,255,255,0.1)" }}
        >
          <Barcode size={18} className="text-qsolar-muted shrink-0" />
          <input
            id="error-code"
            type="text"
            inputMode="text"
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setFocused(false);
                onSubmit();
              }
            }}
            placeholder="مثال: F07 أو F64 أو 59"
            className="flex-1 bg-transparent border-none outline-none
                       text-body text-qsolar-text placeholder:text-qsolar-muted
                       tabular-nums"
          />
        </div>

        {showSuggestions && (
          <ul
            className="absolute z-20 mt-1 inset-x-0 max-h-56 overflow-y-auto overscroll-auto
                         bg-qsolar-surface-2 border border-qsolar-border-strong rounded-md
                         shadow-lg py-1"
          >
            {suggestions.map((code) => (
              <li key={code}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(code);
                    setFocused(false);
                    setTimeout(onSubmit, 50);
                  }}
                  className="w-full text-start px-4 py-2.5 text-body text-qsolar-text
                             tabular-nums active:bg-white/8 transition-colors duration-150"
                >
                  {code}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={!value.trim()}
        className="w-full h-12 flex items-center justify-center gap-2 rounded-md
                   bg-qsolar-orange text-qsolar-bg font-semibold text-body
                   active:scale-[0.98] transition-transform duration-150
                   disabled:opacity-40 disabled:pointer-events-none
                   focus-visible:ring-2 focus-visible:ring-qsolar-orange
                   focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                   touch-manipulation"
      >
        <MagnifyingGlass size={18} weight="bold" />
        بحث
      </button>
    </div>
  );
}
