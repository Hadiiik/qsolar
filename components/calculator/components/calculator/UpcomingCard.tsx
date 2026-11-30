import { Lock } from "@phosphor-icons/react/dist/ssr";
import {
  Ruler,
  BatteryCharging,
  SolarPanel,
  SquaresFour,
} from "@phosphor-icons/react/dist/ssr";
import type { Tool } from "@/lib/calculator/tools";

const ICONS: Record<string, typeof Ruler> = {
  Ruler,
  BatteryCharging,
  SolarPanel,
  SquaresFour,
};

interface Props {
  tool: Tool;
}

export function UpcomingCard({ tool }: Props) {
  const Icon = ICONS[tool.icon] ?? SquaresFour;

  return (
    <div
      className="flex items-center gap-3 rounded-md
                    bg-qsolar-surface/50 border border-qsolar-border
                    px-4 py-3 opacity-60"
    >
      <div
        className="w-9 h-9 rounded-md bg-white/5
                      flex items-center justify-center shrink-0"
      >
        <Icon size={18} weight="duotone" className="text-qsolar-muted" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-body-sm text-qsolar-text font-medium">
          {tool.title}
        </p>
        <p className="text-caption text-qsolar-muted truncate">
          {tool.description}
        </p>
      </div>
      <Lock size={14} weight="bold" className="text-qsolar-muted shrink-0" />
    </div>
  );
}
