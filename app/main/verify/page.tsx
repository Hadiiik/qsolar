"use client";

import { useMemo, useState } from "react";
import {
  MagnifyingGlass,
  CaretRight,
  XCircle,
  SolarPanel,
  BatteryCharging,
  Plug,
  GridFour,
  Lightning,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { adapters } from "@/lib/verification/registry";
import { BrandAdapter } from "@/lib/verification/types";

// تعريف أنواع الفلترة
type FilterType = "all" | "panel" | "inverter" | "battery" | "lifepo4";

export default function VerifyPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const locale = "ar" as const;

  // دالة لترجمة نوع المنتج
  const getProductTypeLabel = (type: string) => {
    switch (type) {
      case "panel":
        return locale === "ar" ? "ألواح شمسية" : "Solar Panels";
      case "inverter":
        return locale === "ar" ? "انفرترات" : "Inverters";
      case "battery":
        return locale === "ar" ? "بطاريات ليثيوم" : "Batteries";
      case "lifepo4":
        return locale === "ar" ? " LiFePO4" : "LiFePO4 ";
      default:
        return type;
    }
  };

  // دالة للحصول على أيقونة مناسبة بناءً على الاسم النصي المخزن في adapter
  const getIconComponent = (iconName: string, productType: string) => {
    const IconMap: Record<string, any> = {
      SolarPanel: SolarPanel,
      Battery: BatteryCharging,
      Plug: Plug,
      GridFour: GridFour,
      Lightning: Lightning,
    };

    if (IconMap[iconName]) return IconMap[iconName];

    // Fallback based on productType
    if (productType === "panel") return SolarPanel;
    if (productType === "battery") return BatteryCharging;
    if (productType === "inverter") return Plug;
    if (productType === "lifepo4") return Lightning;

    return GridFour; // Default
  };

  // منطق الفلترة والبحث
  const filteredAdapters = useMemo(() => {
    const q = query.trim().toLowerCase();

    return adapters.filter((adapter) => {
      // 1. فلترة حسب النوع (Tab)
      if (adapter.productType === "battery") return false;

      if (activeFilter !== "all" && adapter.productType !== activeFilter) {
        return false;
      }

      // 2. فلترة حسب البحث (Search)
      if (!q) return true;

      const ar = adapter.name.ar.toLowerCase();
      const en = adapter.name.en.toLowerCase();
      const id = adapter.id.toLowerCase();

      return ar.includes(q) || en.includes(q) || id.includes(q);
    });
  }, [query, activeFilter]);

  // التعامل مع النقر على الماركة
  const handleBrandClick = (adapterId: string) => {
    router.push(`/main/verify/${adapterId}`);
  };

  // التعامل مع النقر على خيار LiFePO4
  const handleLifepo4Click = () => {
    router.push("/main/verify/lifepo4");
  };

  // هل نعرض خيار LiFePO4 في القائمة؟
  // يظهر فقط عند اختيار فلتر "الكل" أو "بطاريات"
  const showLifepo4Option =
    activeFilter === "all" || activeFilter === "battery";

  // هل يتطابق خيار LiFePO4 مع نص البحث؟
  const lifepo4MatchesSearch = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      "lifepo4".includes(q) ||
      "خلايا".includes(q) ||
      "lifepo4 cells".includes(q)
    );
  }, [query]);

  return (
    <div className="mx-auto flex h-full max-w-lg flex-col bg-qsolar-background">
      {/* Header & Search - Sticky */}
      <header className="sticky top-0 z-10 bg-qsolar-background px-6 pb-4 pt-6 shadow-sm shadow-qsolar-black/10">
        <div className="mb-4 flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-qsolar-text">
            {locale === "ar" ? "الاستعلام عن البيانات" : "Verify Authenticity"}
          </h1>
          <p className="text-sm text-qsolar-muted">
            {locale === "ar"
              ? "اختر الماركة ونوع الجهاز للبدء"
              : "Select brand and device type to start"}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative group mb-4">
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <MagnifyingGlass
              size={20}
              className="text-qsolar-muted group-focus-within:text-qsolar-orange transition-colors"
            />
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "ar" ? "ابحث عن ماركة..." : "Search brand..."
            }
            className="w-full rounded-xl border border-qsolar-border bg-qsolar-surface py-3 pr-10 pl-4 text-sm text-qsolar-text placeholder:text-qsolar-muted focus:border-qsolar-orange focus:outline-none focus:ring-1 focus:ring-qsolar-orange/50 transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute inset-y-0 left-0 flex items-center pl-3 text-qsolar-muted hover:text-qsolar-text"
            >
              <XCircle size={18} weight="fill" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <FilterChip
            label={locale === "ar" ? "الكل" : "All"}
            isActive={activeFilter === "all"}
            onClick={() => setActiveFilter("all")}
          />
          <FilterChip
            label={locale === "ar" ? "ألواح" : "Panels"}
            icon={<SolarPanel size={16} />}
            isActive={activeFilter === "panel"}
            onClick={() => setActiveFilter("panel")}
          />
          <FilterChip
            label={locale === "ar" ? "انفرترات" : "Inverters"}
            icon={<Plug size={16} />}
            isActive={activeFilter === "inverter"}
            onClick={() => setActiveFilter("inverter")}
          />
          <FilterChip
            label={locale === "ar" ? "بطاريات" : "Batteries"}
            icon={<BatteryCharging size={16} />}
            isActive={activeFilter === "battery"}
            onClick={() => setActiveFilter("battery")}
          />
          <FilterChip
            label={locale === "ar" ? " LiFePO4" : "LiFePO4 "}
            icon={<Lightning size={16} />}
            isActive={activeFilter === "lifepo4"}
            onClick={() => {
              setActiveFilter("lifepo4");
              handleLifepo4Click();
            }}
          />
        </div>
      </header>

      {/* List Container */}
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        {filteredAdapters.length === 0 &&
        !(showLifepo4Option && lifepo4MatchesSearch) ? (
          <div className="mt-12 flex flex-col items-center justify-center text-center opacity-60">
            <MagnifyingGlass
              size={48}
              className="mb-4 text-qsolar-border-strong"
            />
            <p className="text-base font-medium text-qsolar-text">
              {locale === "ar" ? "لا توجد نتائج مطابقة" : "No matching results"}
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {filteredAdapters.map((adapter) => (
              <li key={adapter.id}>
                <BrandListItem
                  adapter={adapter}
                  locale={locale}
                  onClick={() => handleBrandClick(adapter.id)}
                  getProductTypeLabel={getProductTypeLabel}
                  getIconComponent={getIconComponent}
                />
              </li>
            ))}

            {/* خيار LiFePO4 - يظهر في آخر القائمة */}
            {showLifepo4Option && lifepo4MatchesSearch && (
              <li>
                <button
                  onClick={handleLifepo4Click}
                  className="group flex w-full items-center gap-4 rounded-xl bg-qsolar-surface p-4 text-right transition-all duration-200 hover:bg-qsolar-surface-hover active:scale-[0.98] active:bg-qsolar-surface-active border border-transparent hover:border-qsolar-border-strong"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-qsolar-surface-2 text-qsolar-orange group-hover:bg-qsolar-orange/10 transition-colors">
                    <Lightning size={24} weight="duotone" />
                  </div>
                  <div className="flex flex-1 flex-col items-start gap-1 text-right">
                    <span className="text-base font-semibold text-qsolar-text group-hover:text-qsolar-orange transition-colors">
                      {locale === "ar" ? " LiFePO4" : "LiFePO4 Cells"}
                    </span>
                    <span className="text-xs text-qsolar-muted">
                      {locale === "ar"
                        ? "الاستعلام عن خلايا الليثيوم"
                        : "Verify lithium cells"}
                    </span>
                  </div>
                  <CaretRight
                    size={20}
                    className="shrink-0 text-qsolar-border-strong transition-transform duration-200 group-hover:translate-x-[-4px] group-hover:text-qsolar-orange rtl:rotate-180"
                  />
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

// --- Sub Components ---

function FilterChip({
  label,
  icon,
  isActive,
  onClick,
}: {
  label: string;
  icon?: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all
        ${
          isActive
            ? "bg-qsolar-orange text-white shadow-md shadow-qsolar-orange/20"
            : "bg-qsolar-surface text-qsolar-muted hover:bg-qsolar-surface-hover hover:text-qsolar-text border border-qsolar-border"
        }
      `}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function BrandListItem({
  adapter,
  locale,
  onClick,
  getProductTypeLabel,
  getIconComponent,
}: {
  adapter: BrandAdapter;
  locale: "ar" | "en";
  onClick: () => void;
  getProductTypeLabel: (type: string) => string;
  getIconComponent: (iconName: string, productType: string) => any;
}) {
  const IconComp = getIconComponent(adapter.icon, adapter.productType);
  const typeName = getProductTypeLabel(adapter.productType);

  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-4 rounded-xl bg-qsolar-surface p-4 text-right transition-all duration-200 hover:bg-qsolar-surface-hover active:scale-[0.98] active:bg-qsolar-surface-active border border-transparent hover:border-qsolar-border-strong"
    >
      {/* Logo / Icon Area */}
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-qsolar-surface-2 text-qsolar-orange group-hover:bg-qsolar-orange/10 transition-colors">
        <IconComp size={24} weight="duotone" />
      </div>

      {/* Text Content */}
      <div className="flex flex-1 flex-col items-start gap-1 text-right">
        <span className="text-base font-semibold text-qsolar-text group-hover:text-qsolar-orange transition-colors">
          {locale === "ar" ? adapter.name.ar : adapter.name.en}
        </span>
        <span className="text-xs text-qsolar-muted">{typeName}</span>
      </div>

      {/* Arrow */}
      <CaretRight
        size={20}
        className="shrink-0 text-qsolar-border-strong transition-transform duration-200 group-hover:translate-x-[-4px] group-hover:text-qsolar-orange rtl:rotate-180"
      />
    </button>
  );
}
