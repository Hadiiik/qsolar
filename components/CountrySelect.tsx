"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import {
  MagnifyingGlass,
  CaretDown,
  Check,
  GlobeHemisphereWest,
} from "@phosphor-icons/react";

// قائمة الدول - الأولوية لسوريا، تركيا، العراق
const COUNTRIES = [
  { code: "SY", nameAr: "سوريا", nameEn: "Syria" },
  { code: "TR", nameAr: "تركيا", nameEn: "Turkey" },
  { code: "IQ", nameAr: "العراق", nameEn: "Iraq" },
  { code: "SA", nameAr: "السعودية", nameEn: "Saudi Arabia" },
  { code: "AE", nameAr: "الإمارات", nameEn: "United Arab Emirates" },
  { code: "EG", nameAr: "مصر", nameEn: "Egypt" },
  { code: "JO", nameAr: "الأردن", nameEn: "Jordan" },
  { code: "KW", nameAr: "الكويت", nameEn: "Kuwait" },
  { code: "QA", nameAr: "قطر", nameEn: "Qatar" },
  { code: "OM", nameAr: "عمان", nameEn: "Oman" },
  { code: "BH", nameAr: "البحرين", nameEn: "Bahrain" },
  { code: "YE", nameAr: "اليمن", nameEn: "Yemen" },
  { code: "LB", nameAr: "لبنان", nameEn: "Lebanon" },
  { code: "PS", nameAr: "فلسطين", nameEn: "Palestine" },
  { code: "DZ", nameAr: "الجزائر", nameEn: "Algeria" },
  { code: "MA", nameAr: "المغرب", nameEn: "Morocco" },
  { code: "TN", nameAr: "تونس", nameEn: "Tunisia" },
  { code: "LY", nameAr: "ليبيا", nameEn: "Libya" },
  { code: "SD", nameAr: "السودان", nameEn: "Sudan" },
  { code: "PL", nameAr: "بولندا", nameEn: "Poland" },
  { code: "PK", nameAr: "باكستان", nameEn: "Pakistan" },
  { code: "CN", nameAr: "الصين", nameEn: "China" },
  { code: "DE", nameAr: "ألمانيا", nameEn: "Germany" },
  { code: "US", nameAr: "الولايات المتحدة", nameEn: "United States" },
  { code: "GB", nameAr: "المملكة المتحدة", nameEn: "United Kingdom" },
  { code: "FR", nameAr: "فرنسا", nameEn: "France" },
  { code: "IT", nameAr: "إيطاليا", nameEn: "Italy" },
  { code: "ES", nameAr: "إسبانيا", nameEn: "Spain" },
  { code: "NL", nameAr: "هولندا", nameEn: "Netherlands" },
  { code: "BE", nameAr: "بلجيكا", nameEn: "Belgium" },
  { code: "BR", nameAr: "البرازيل", nameEn: "Brazil" },
  { code: "IN", nameAr: "الهند", nameEn: "India" },
  { code: "JP", nameAr: "اليابان", nameEn: "Japan" },
  { code: "KR", nameAr: "كوريا الجنوبية", nameEn: "South Korea" },
  { code: "AU", nameAr: "أستراليا", nameEn: "Australia" },
  { code: "ZA", nameAr: "جنوب أفريقيا", nameEn: "South Africa" },
  // يمكنك إضافة باقي دول العالم هنا حسب الحاجة
];

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  locale?: "ar" | "en";
}

export function CountrySelect({
  value,
  onChange,
  disabled,
  locale = "ar",
}: CountrySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // إغلاق القائمة عند النقر خارجها
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // تركيز حقل البحث عند فتح القائمة
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    } else {
      setSearchQuery("");
    }
  }, [isOpen]);

  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return COUNTRIES;
    const q = searchQuery.toLowerCase();
    return COUNTRIES.filter(
      (c) =>
        c.nameAr.includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const selectedCountry = COUNTRIES.find((c) => c.code === value);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* زر القائمة */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-12 flex items-center justify-between rounded-md border border-qsolar-border bg-qsolar-surface px-4 text-body text-qsolar-text transition-colors duration-200 focus:border-qsolar-orange focus:outline-none focus:ring-1 focus:ring-qsolar-orange disabled:opacity-50 touch-manipulation"
      >
        <div className="flex items-center gap-2">
          <GlobeHemisphereWest size={20} className="text-qsolar-muted" />
          <span>
            {selectedCountry
              ? locale === "ar"
                ? selectedCountry.nameAr
                : selectedCountry.nameEn
              : locale === "ar"
                ? "اختر الدولة"
                : "Select Country"}
          </span>
        </div>
        <CaretDown
          size={16}
          className={`text-qsolar-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* القائمة المنسدلة */}
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full rounded-lg border border-qsolar-border bg-qsolar-surface shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          {/* حقل البحث */}
          <div className="p-2 border-b border-qsolar-border sticky top-0 bg-qsolar-surface z-10 rounded-t-lg">
            <div className="relative">
              <MagnifyingGlass
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-qsolar-muted"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  locale === "ar" ? "ابحث عن دولة..." : "Search country..."
                }
                className="w-full h-10 rounded-md bg-qsolar-surface-2 border border-transparent px-9 text-sm text-qsolar-text placeholder:text-qsolar-muted focus:border-qsolar-orange focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* خيارات الدول */}
          <ul className="max-h-60 overflow-y-auto p-1 space-y-1">
            {filteredCountries.length === 0 ? (
              <li className="px-4 py-3 text-center text-sm text-qsolar-muted">
                {locale === "ar" ? "لا توجد نتائج" : "No results found"}
              </li>
            ) : (
              filteredCountries.map((country) => (
                <li key={country.code}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(country.code);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm transition-colors ${
                      value === country.code
                        ? "bg-qsolar-orange/10 text-qsolar-orange font-semibold"
                        : "text-qsolar-text hover:bg-qsolar-surface-2"
                    }`}
                  >
                    <span>
                      {locale === "ar" ? country.nameAr : country.nameEn}
                    </span>
                    {value === country.code && (
                      <Check size={16} weight="bold" />
                    )}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
