"use client";

import { HERO_TOOL, OTHER_TOOLS, UPCOMING_TOOLS } from "@/lib/calculator/tools";
import { HeroTool } from "@/components/calculator/HeroTool";
import { ToolRow } from "@/components/calculator/ToolRow";
import { UpcomingRow } from "@/components/calculator/UpcomingRow";

export function CalculatorHub() {
  return (
    <div className="h-dvh flex flex-col bg-qsolar-bg">
      <div
        data-scroll-area
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain
                   px-6 pt-[env(safe-area-inset-top)]
                   pb-[calc(env(safe-area-inset-bottom)+5rem)]"
      >
        <div className="space-y-8 max-w-2xl mx-auto">
          {/* العنوان */}
          <div className="space-y-1.5 pt-6">
            <h1 className="text-2xl font-bold text-qsolar-text">الأدوات</h1>
            <p className="text-body-sm text-qsolar-text-secondary">
              أدوات دقيقة لحساب منظومتك الشمسية
            </p>
          </div>

          {/* البطل — مرة واحدة فقط */}
          <HeroTool tool={HERO_TOOL} />

          {/* أدوات أخرى — بلا صناديق، فواصل فقط */}
          {OTHER_TOOLS.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-caption text-qsolar-text-secondary font-medium">
                أدوات أخرى
              </h2>
              <div className="grid grid-cols-2 gap-3 auto-rows-fr">
                {OTHER_TOOLS.map((tool) => (
                  <ToolRow key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          )}

          {/* قريباً */}
          {UPCOMING_TOOLS.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-caption text-qsolar-text-secondary font-medium">
                قريباً
              </h2>
              <div className="rounded-lg bg-qsolar-surface border border-qsolar-border divide-y divide-qsolar-border">
                {UPCOMING_TOOLS.map((tool) => (
                  <UpcomingRow key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
