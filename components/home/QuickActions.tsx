"use client";

import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Warning,
  Calculator,
  SolarPanel,
  type Icon,
} from "@phosphor-icons/react";

const ACTIONS: Array<{
  href: string;
  label: string;
  icon: Icon;
}> = [
  { href: "/main/verify", label: "تحقق", icon: ShieldCheck },
  { href: "/main/guide", label: "أعطال", icon: Warning },
  { href: "/main/calculator", label: "حاسبة", icon: Calculator },
  { href: "/main/calculator/designer", label: "تصميم", icon: SolarPanel },
];

export function QuickActions() {
  const router = useRouter();

  return (
    <section className="space-y-3">
      <h2 className="text-caption text-qsolar-text-secondary font-medium">
        إجراءات سريعة
      </h2>
      <div className="grid grid-cols-4 gap-3">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.href}
              type="button"
              onClick={() => router.push(a.href)}
              className="flex flex-col items-center justify-center gap-2
                         h-20 rounded-lg bg-qsolar-surface border border-qsolar-border
                         active:scale-95 transition-transform duration-150
                         focus-visible:ring-2 focus-visible:ring-qsolar-orange
                         focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                         touch-manipulation"
            >
              <Icon size={22} weight="duotone" className="text-qsolar-orange" />
              <span className="text-caption text-qsolar-text">{a.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
