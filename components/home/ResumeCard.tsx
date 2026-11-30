"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ClockCounterClockwise } from "@phosphor-icons/react";
import { TOOLS, type Tool } from "@/lib/calculator/tools";

const LAST_TOOL_KEY = "qsolar.calculator.last-tool";

export function ResumeCard() {
  const router = useRouter();
  const [tool, setTool] = useState<Tool | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = window.localStorage.getItem(LAST_TOOL_KEY);
    const found =
      TOOLS.find((t) => t.id === id && t.status === "ready") ?? null;
    setTool(found);
    setMounted(true);
  }, []);

  // لا تعرض شيئاً حتى يتأكد العميل من localStorage
  if (!mounted || !tool) return null;

  return (
    <section className="space-y-2">
      <h2 className="text-caption text-qsolar-text-secondary font-medium">
        تابع من حيث توقفت
      </h2>
      <button
        type="button"
        onClick={() => router.push(tool.href)}
        className="w-full text-start rounded-lg bg-qsolar-surface
                   border border-qsolar-border p-4
                   flex items-center gap-3
                   active:scale-[0.99] transition-transform duration-150
                   focus-visible:ring-2 focus-visible:ring-qsolar-orange
                   focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                   touch-manipulation"
      >
        <div
          className="w-9 h-9 rounded-md bg-qsolar-orange/10
                        flex items-center justify-center shrink-0"
        >
          <ClockCounterClockwise
            size={18}
            weight="duotone"
            className="text-qsolar-orange"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-body text-qsolar-text font-medium truncate">
            {tool.title}
          </p>
          <p className="text-caption text-qsolar-muted truncate">
            آخر أداة استخدمتها
          </p>
        </div>
        <ArrowLeft
          size={16}
          weight="bold"
          className="text-qsolar-muted shrink-0"
        />
      </button>
    </section>
  );
}
