"use client";

import { OTHER_TOOLS } from "@/lib/calculator/tools";
import { ToolRow } from "@/components/calculator/ToolRow";

export function ToolsGrid() {
  return (
    <section className="space-y-3">
      <h2 className="text-caption text-qsolar-text-secondary font-medium">
        الأدوات
      </h2>
      <div className="grid grid-cols-2 gap-3 auto-rows-fr">
        {OTHER_TOOLS.map((tool) => (
          <ToolRow key={tool.id} tool={tool} />
        ))}
      </div>
    </section>
  );
}
