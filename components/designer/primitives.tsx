"use client";
import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-qsolar-surface border border-qsolar-border rounded-lg p-4 ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  icon,
  children,
}: {
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <h2 className="flex items-center gap-2 mb-3 text-[13px] font-semibold text-qsolar-text-secondary">
      {icon}
      {children}
    </h2>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: ReactNode;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-[11px] text-qsolar-text-secondary font-semibold uppercase tracking-wide">
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-[11px] text-qsolar-muted">{hint}</span>
      )}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full h-12 px-3 bg-qsolar-surface-2 border border-qsolar-border-strong rounded-md text-qsolar-text text-[15px] tabular-nums focus:outline-none focus:border-qsolar-orange focus:ring-2 focus:ring-qsolar-orange/30 transition-colors"
    />
  );
}

export function Segmented({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  const cols =
    options.length === 2
      ? "grid-cols-2"
      : options.length === 3
        ? "grid-cols-3"
        : "grid-cols-4";
  return (
    <div
      className={`grid gap-1 p-1 bg-qsolar-surface-2 border border-qsolar-border rounded-md ${cols}`}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`min-h-11 rounded-sm text-[13px] font-semibold touch-manipulation transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange ${
              active
                ? "bg-qsolar-orange text-qsolar-bg"
                : "text-qsolar-text-secondary active:bg-white/5"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full h-12 rounded-md bg-qsolar-orange text-qsolar-bg font-bold text-[15px] flex items-center justify-center gap-2 touch-manipulation transition-transform active:scale-95 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full h-12 rounded-md bg-white/[0.08] text-qsolar-text font-semibold text-[15px] flex items-center justify-center gap-2 touch-manipulation transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg ${className}`}
    >
      {children}
    </button>
  );
}

export function ScrollArea({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${className}`}
      style={{ WebkitOverflowScrolling: "touch" }}
    >
      {children}
    </div>
  );
}

export function NumberInput({
  value,
  onCommit,
  decimals = false,
  className = "",
  ...rest
}: {
  value: number;
  onCommit: (v: number) => void;
  decimals?: boolean;
  className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const [text, setText] = useState<string>(String(value));
  const focused = useRef(false);

  // مزامنة القيمة الخارجية أثناء عدم التركيز
  useEffect(() => {
    if (!focused.current) setText(String(value));
  }, [value]);

  const commit = () => {
    const parsed = parseFloat(text);
    onCommit(Number.isFinite(parsed) ? parsed : 0);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // اسمح بالأرقام + . + - فقط
    if (raw === "" || /^-?\d*\.?\d*$/.test(raw)) {
      setText(raw);
      // لا commit هنا — فقط عند blur. (لكن نبقى محدّثين الحالة المحلية)
    }
  };

  return (
    <input
      {...rest}
      type="text"
      inputMode={decimals ? "decimal" : "numeric"}
      pattern={decimals ? "[0-9.]*" : "[0-9]*"}
      value={text}
      onChange={handleChange}
      onFocus={() => (focused.current = true)}
      onBlur={() => {
        focused.current = false;
        commit();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      className={`w-full h-12 px-3 bg-qsolar-surface-2 border border-qsolar-border-strong rounded-md text-qsolar-text text-[15px] tabular-nums focus:outline-none focus:border-qsolar-orange focus:ring-2 focus:ring-qsolar-orange/30 transition-colors ${className}`}
    />
  );
}