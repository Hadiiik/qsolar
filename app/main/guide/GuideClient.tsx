"use client";

import { useState, useMemo, useCallback } from "react";
import { BrandSelect } from "@/components/guide/BrandSelect";
import { ErrorSearch } from "@/components/guide/ErrorSearch";
import { ErrorCard } from "@/components/guide/ErrorCard";
import { NoResults } from "@/components/guide/NoResults";
import { searchErrors, getErrorsByBrand } from "@/lib/guide/search";
import type { BrandFilter } from "@/lib/guide/types";

export function GuideClient() {
  const [brand, setBrand] = useState<BrandFilter>("all");
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const results = useMemo(() => {
    // وضع "عرض كل الأعطال"
    if (showAll && brand !== "all") {
      const all = getErrorsByBrand(brand);
      return { exact: all, similar: [] };
    }
    if (!submitted || !query.trim()) return null;
    return searchErrors(query, brand);
  }, [query, brand, submitted, showAll]);

  const handleSearch = useCallback(() => {
    if (query.trim()) {
      setShowAll(false);
      setSubmitted(true);
    }
  }, [query]);

  const handleBrandChange = useCallback((v: BrandFilter) => {
    setBrand(v);
    setSubmitted(false);
    setShowAll(false);
    setQuery("");
  }, []);

  const handleShowAll = useCallback(() => {
    if (brand !== "all") {
      setShowAll(true);
      setSubmitted(false);
      setQuery("");
    }
  }, [brand]);

  const hasResults =
    results && (results.exact.length > 0 || results.similar.length > 0);

  const allItems = results ? [...results.exact, ...results.similar] : [];

  // نفعّل السكرول الداخلي فقط عند تجاوز 4 عناصر
  const needsScroll = allItems.length > 4;

  return (
    <div
      className="h-dvh flex flex-col overflow-x-hidden bg-qsolar-bg
            [&_button]:transition-transform [&_button]:duration-100
            [&_button]:shadow-[0_3px_0_rgba(0,0,0,0.18)]
            [&_button:active]:translate-y-[2px] [&_button:active]:scale-[0.97]"
    >
      {/* حاوية التمرير الوحيدة */}
      <div
        data-scroll-area
        className="flex-1 min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain
                   px-6 pt-[env(safe-area-inset-top)]
                   pb-[calc(env(safe-area-inset-bottom)+5rem)]"
      >
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* عنوان الصفحة */}
          <div className="pt-6">
            <h1 className="text-2xl font-bold text-qsolar-text">
              دليل الأعطال
            </h1>
            <p className="text-body-sm text-qsolar-text-secondary mt-1">
              ابحث برمز الخطأ أو تصفح حسب الماركة
            </p>
          </div>

          {/* بطاقة البحث */}
          <section className="bg-qsolar-surface rounded-lg p-4 space-y-4">
            <BrandSelect
              value={brand}
              onChange={handleBrandChange}
              onShowAll={handleShowAll}
            />
            <ErrorSearch
              value={query}
              onChange={setQuery}
              onSubmit={handleSearch}
              brand={brand}
            />
          </section>

          {/* لا نتائج */}
          {submitted && !hasResults && (
            <NoResults query={query} brand={brand} />
          )}

          {/* النتائج */}
          {hasResults && (
            <section className="bg-qsolar-surface-2 border border-qsolar-border rounded-xl p-4 space-y-3">
              {/* رأس الحاوية */}
              <div className="flex items-center justify-between">
                <h2 className="text-h3 text-qsolar-text">
                  {showAll ? "جميع الأعطال" : "النتائج"}
                </h2>
                <span
                  className="px-2.5 py-0.5 rounded-full bg-qsolar-orange/15
                       text-qsolar-orange text-caption font-semibold tabular-nums"
                >
                  {allItems.length}
                </span>
              </div>

              {/* حاوية السكرول — تُفعّل عند > 4 عناصر */}
              <div
                {...(needsScroll
                  ? {
                      "data-scroll-area": true,
                      className:
                        "max-h-[55dvh] overflow-y-auto overscroll-auto pe-1 space-y-2",
                    }
                  : { className: "space-y-2" })}
              >
                {allItems.map((err, i) => (
                  <ErrorCard
                    key={`${err.brand}-${err.code}`}
                    error={err}
                    defaultOpen={
                      allItems.length === 1 || (allItems.length <= 3 && i === 0)
                    }
                  />
                ))}
              </div>

              {/* تلميح بصري عند النهاية */}
              {needsScroll && (
                <div className="h-4 bg-gradient-to-t from-qsolar-surface-2 to-transparent pointer-events-none -mt-4" />
              )}
            </section>
          )}

          {/* حالة أولية — نص هادئ فقط، لا حاويات، لا إحصائيات */}
          {!submitted && !showAll && (
            <p className="text-body-sm text-qsolar-muted text-center py-8">
              اكتب رمز خطأ أو اختر ماركة لعرض أعطالها
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
