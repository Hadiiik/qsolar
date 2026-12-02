"use client";

import { useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { FAQ } from "./constants";

export default function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="faq-title"
      className="px-6 py-6 space-y-3 border-t border-qsolar-border"
    >
      <h2 id="faq-title" className="text-h2 font-semibold text-qsolar-text">
        الأسئلة الشائعة
      </h2>

      {/* Flat accordion: فواصل رقيقة فقط، لا صناديق */}
      <div className="divide-y divide-qsolar-border">
        {FAQ.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="w-full min-h-[52px] flex items-center justify-between gap-3 py-3 text-start transition-colors duration-150 ease-ios active:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange focus-visible:ring-inset rounded touch-manipulation"
              >
                <span className="text-body font-medium text-qsolar-text">
                  {item.q}
                </span>
                <CaretDown
                  size={18}
                  weight="bold"
                  className={`shrink-0 text-qsolar-text-secondary transition-transform duration-200 ease-ios ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              <div
                className={`grid transition-all duration-200 ease-ios ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="pb-4 text-body-sm text-qsolar-text-secondary leading-relaxed">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
