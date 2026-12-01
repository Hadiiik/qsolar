"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, SolarPanel } from "@phosphor-icons/react";
import type { Tool } from "@/lib/calculator/tools";

const LAST_TOOL_KEY = "qsolar.calculator.last-tool";

interface Props {
  tool: Tool;
}

export function HeroTool({ tool }: Props) {
  const router = useRouter();

  function handleClick() {
    window.localStorage.removeItem("qsolar.designer.history");

    const designerState = window.localStorage.getItem("qsolar.designer.v1");
    if (designerState) {
      try {
        const state = JSON.parse(designerState);
        if (state && typeof state === "object" && "step" in state) {
          state.step = 0;
          window.localStorage.setItem("qsolar.designer.v1", JSON.stringify(state));
        }
      } catch {
        // Ignore invalid stored JSON.
      }
    }
    
    window.localStorage.setItem(LAST_TOOL_KEY, tool.id);
    router.push(tool.href);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="w-full text-start rounded-xl
                 bg-qsolar-surface border border-qsolar-border
                 active:scale-[0.99] transition-transform duration-150
                 focus-visible:ring-2 focus-visible:ring-qsolar-orange
                 focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                 touch-manipulation"
    >
      <div className="p-5 space-y-4">
        {/* صف الأيقونة + العنوان */}
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-md bg-qsolar-orange/10
                          flex items-center justify-center shrink-0"
          >
            <SolarPanel
              size={22}
              weight="duotone"
              className="text-qsolar-orange"
            />
          </div>
          <h2 className="text-h2 text-qsolar-text">{tool.title}</h2>
        </div>

        {/* الوصف */}
        <p className="text-body-sm text-qsolar-text-secondary leading-relaxed">
          {tool.description}
        </p>

        {/* CTA — سهم ثابت في نهاية السطر */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-body-sm font-semibold text-qsolar-orange">
            ابدأ التصميم
          </span>
          <ArrowLeft size={18} weight="bold" className="text-qsolar-orange" />
        </div>
      </div>
    </button>
  );
}
