"use client";

import { useState, useRef, useEffect } from "react";
import { CaretDown, Check, ListMagnifyingGlass } from "@phosphor-icons/react";
import { brandConfig } from "@/lib/guide/data";
import type { BrandFilter } from "@/lib/guide/types";

interface Props {
  value: BrandFilter;
  onChange: (v: BrandFilter) => void;
  onShowAll: () => void; // ⬅️ جديد
}

const options: BrandFilter[] = ["all", "deye", "sinexcel", "voltronic"];

export function BrandSelect({ value, onChange, onShowAll }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const current = brandConfig[value];

  return (
    <div className="space-y-2" ref={ref}>
      <label className="text-caption text-qsolar-text-secondary">
        اختر الماركة
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="w-full h-12 flex items-center justify-between
                     bg-qsolar-bg border border-qsolar-border rounded-md px-4
                     text-qsolar-text text-body
                     active:scale-[0.99] transition-transform duration-150
                     focus-visible:ring-2 focus-visible:ring-qsolar-orange
                     focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                     touch-manipulation"
        >
          <span>{current.name}</span>
          <CaretDown
            size={16}
            weight="bold"
            className={`text-qsolar-muted transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <ul
            role="listbox"
            className="absolute z-30 mt-2 inset-x-0 max-h-64 overflow-y-auto overscroll-auto
                       bg-qsolar-surface-2 border border-qsolar-border-strong rounded-md
                       shadow-lg py-1"
            data-scroll-area
          >
            {options.map((key) => {
              const cfg = brandConfig[key];
              const active = key === value;
              return (
                <li key={key}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange(key);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3
                                text-body text-start transition-colors duration-150
                                active:bg-white/8
                                ${
                                  active
                                    ? "text-qsolar-orange bg-qsolar-orange/10"
                                    : "text-qsolar-text"
                                }`}
                  >
                    <span>{cfg.name}</span>
                    {active && <Check size={16} weight="bold" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* ⬇️ زر عرض كل الأعطال — يظهر فقط عند اختيار ماركة محددة */}
      {value !== "all" && (
        <button
          type="button"
          onClick={onShowAll}
          className="w-full h-11 flex items-center justify-center gap-2 rounded-md
                     bg-white/5 text-qsolar-text text-body-sm font-medium
                     active:bg-white/8 transition-colors duration-150
                     focus-visible:ring-2 focus-visible:ring-qsolar-orange
                     focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                     touch-manipulation"
        >
          <ListMagnifyingGlass size={16} weight="bold" />
          عرض جميع أعطال {current.name}
        </button>
      )}
    </div>
  );
}
