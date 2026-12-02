"use client";

import { AdBanner } from "@/components/home/AdBanner";
import { Greeting } from "@/components/home/Greeting";
import { HistorySummary } from "@/components/home/HistorySummary";
import { QuickActions } from "@/components/home/QuickActions";
import { ResumeCard } from "@/components/home/ResumeCard";
import { ToolsGrid } from "@/omponents/home/ToolsGrid";


export function HomeClient() {
  return (
    <div className="h-dvh flex flex-col bg-qsolar-bg">
      <div
        data-scroll-area
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain
                   px-6 pt-[calc(env(safe-area-inset-top)+20px)]
                   pb-[calc(env(safe-area-inset-bottom)+5rem)]"
      >
        <div className="space-y-8 max-w-2xl mx-auto">
          <Greeting />
          {/* <AdBanner /> */}
          <ResumeCard />
          <QuickActions />
          <ToolsGrid />
          <HistorySummary />
        </div>
      </div>
    </div>
  );
}
