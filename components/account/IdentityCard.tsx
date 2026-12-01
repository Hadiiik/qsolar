"use client";

import { UserCircle, ClockCounterClockwise } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";

interface Props {
  name: string;
  status: "trial" | "active" | "expired";
  expiresAt?: string;
  lastOperation?: string;
}

const STATUS_LABEL: Record<Props["status"], string> = {
  trial: "تجريبي",
  active: "مفعّل",
  expired: "منتهي",
};

const STATUS_COLOR: Record<Props["status"], string> = {
  trial: "text-qsolar-yellow",
  active: "text-qsolar-green",
  expired: "text-qsolar-red",
};

export function IdentityCard({
  name,
  status,
  expiresAt,
  lastOperation,
}: Props) {
  const router = useRouter();

  return (
    <div className="rounded-lg bg-qsolar-surface border border-qsolar-border p-4 space-y-3">
      <div className="flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-full bg-qsolar-orange/10
                        flex items-center justify-center shrink-0"
        >
          <UserCircle
            size={26}
            weight="duotone"
            className="text-qsolar-orange"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-h3 text-qsolar-text">{name}</p>
          <p className="text-caption">
            <span className={STATUS_COLOR[status]}>{STATUS_LABEL[status]}</span>
            {expiresAt && (
              <span className="text-qsolar-muted"> • ينتهي {expiresAt}</span>
            )}
          </p>
        </div>
      </div>

      {lastOperation && (
        <button
          type="button"
          onClick={() => router.push("/main/history")}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md
                     bg-white/5 active:bg-white/8 transition-colors duration-150
                     focus-visible:ring-2 focus-visible:ring-qsolar-orange
                     focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                     touch-manipulation"
        >
          <ClockCounterClockwise
            size={14}
            weight="bold"
            className="text-qsolar-muted shrink-0"
          />
          <span className="text-caption text-qsolar-text-secondary flex-1 text-start">
            آخر عملية: {lastOperation}
          </span>
        </button>
      )}
    </div>
  );
}
