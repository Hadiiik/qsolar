"use client";

import type { Icon } from "@phosphor-icons/react";
import { CaretLeft } from "@phosphor-icons/react";

interface Props {
  icon: Icon;
  label: string;
  value?: string;
  onClick?: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export function SettingRow({
  icon: Icon,
  label,
  value,
  onClick,
  destructive = false,
  disabled = false,
}: Props) {
  const isButton = !!onClick;

  const content = (
    <>
      <div
        className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0
                    ${destructive ? "bg-qsolar-red/10" : "bg-white/5"}`}
      >
        <Icon
          size={18}
          weight="duotone"
          className={
            destructive ? "text-qsolar-red" : "text-qsolar-text-secondary"
          }
        />
      </div>
      <span
        className={`flex-1 text-start text-body
                    ${destructive ? "text-qsolar-red" : "text-qsolar-text"}`}
      >
        {label}
      </span>
      {value && (
        <span className="text-body-sm text-qsolar-text-secondary truncate max-w-[40%]">
          {value}
        </span>
      )}
      {isButton && !disabled && (
        <CaretLeft
          size={14}
          weight="bold"
          className="text-qsolar-muted shrink-0"
        />
      )}
    </>
  );

  if (!isButton) {
    return (
      <div className="flex items-center gap-3 px-4 py-3.5 min-h-14">
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center gap-3 px-4 py-3.5 min-h-14
                 active:bg-white/5 transition-colors duration-150
                 focus-visible:ring-2 focus-visible:ring-qsolar-orange
                 focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                 focus-visible:outline-none
                 disabled:opacity-40 disabled:pointer-events-none
                 touch-manipulation"
    >
      {content}
    </button>
  );
}
