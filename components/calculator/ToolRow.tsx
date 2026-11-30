"use client";

import { useRouter } from "next/navigation";
import {
  Ruler,
  BatteryCharging,
  SolarPanel,
  SquaresFour,
  ArrowLeft,
  type Icon,
} from "@phosphor-icons/react";
import type { Tool } from "@/lib/calculator/tools";

const ICONS: Record<string, Icon> = {
  Ruler,
  BatteryCharging,
  SolarPanel,
  SquaresFour,
};

const LAST_TOOL_KEY = "qsolar.calculator.last-tool";

interface Props {
  tool: Tool;
}

export function ToolRow({ tool }: Props) {
  const router = useRouter();
  const Icon = ICONS[tool.icon] ?? SquaresFour;

  function handleClick() {
    window.localStorage.setItem(LAST_TOOL_KEY, tool.id);
    router.push(tool.href);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="h-full w-full text-start rounded-lg
                 bg-qsolar-surface border border-qsolar-border
                 p-4 flex flex-col gap-3
                 active:scale-[0.98] transition-transform duration-150
                 focus-visible:ring-2 focus-visible:ring-qsolar-orange
                 focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                 touch-manipulation"
    >
      {/* أيقونة */}
      <div
        className="w-9 h-9 rounded-md bg-white/5
                      flex items-center justify-center"
      >
        <Icon size={18} weight="duotone" className="text-qsolar-text" />
      </div>

      {/* العنوان + الوصف */}
      <div className="flex-1 space-y-1 min-h-0">
        <h3 className="text-h3 text-qsolar-text leading-snug">{tool.title}</h3>
        <p className="text-caption text-qsolar-muted leading-snug line-clamp-2">
          {tool.description}
        </p>
      </div>

      {/* سهم موحّد في نهاية السطر */}
      <div className="flex justify-end">
        <ArrowLeft size={16} weight="bold" className="text-qsolar-muted" />
      </div>
    </button>
  );
}
