"use client";

import { useRouter } from "next/navigation";
import {
  Ruler,
  BatteryCharging,
  SolarPanel,
  SquaresFour,
  ArrowUpLeft,
} from "@phosphor-icons/react";
import type { Tool } from "@/lib/calculator/tools";

const ICONS = {
  Ruler,
  BatteryCharging,
  SolarPanel,
  SquaresFour,
} as const;

interface Props {
  tool: Tool;
}

export function ToolCard({ tool }: Props) {
  const router = useRouter();
  const Icon = ICONS[tool.icon] ?? SquaresFour;

  return (
    <button
      type="button"
      onClick={() => {
        window.localStorage.setItem("qsolar.calculator.last-tool", tool.id);
        router.push(tool.href);
      }}
      className="text-start rounded-lg p-4 min-h-[140px]
                 bg-qsolar-surface border border-qsolar-border
                 flex flex-col justify-between gap-3
                 active:scale-[0.98] transition-transform duration-150
                 focus-visible:ring-2 focus-visible:ring-qsolar-orange
                 focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                 touch-manipulation"
    >
      {/* أيقونة */}
      <div
        className="w-10 h-10 rounded-md bg-white/5
                      flex items-center justify-center"
      >
        <Icon size={20} weight="duotone" className="text-qsolar-text" />
      </div>

      {/* النص */}
      <div className="space-y-1">
        <h3 className="text-h3 text-qsolar-text">{tool.title}</h3>
        <p className="text-caption text-qsolar-muted leading-snug line-clamp-2">
          {tool.description}
        </p>
      </div>

      {/* سهم صغير */}
      <ArrowUpLeft
        size={14}
        weight="bold"
        className="text-qsolar-muted self-end"
      />
    </button>
  );
}
