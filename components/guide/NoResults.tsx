import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { brandConfig } from "@/lib/guide/data";
import type { BrandFilter } from "@/lib/guide/types";

interface Props {
  query: string;
  brand: BrandFilter;
}

export function NoResults({ query, brand }: Props) {
  const brandName = brand === "all" ? "جميع الماركات" : brandConfig[brand].name;

  return (
    <div className="bg-qsolar-surface border border-qsolar-border rounded-lg p-6 text-center space-y-3">
      <MagnifyingGlass
        size={32}
        weight="duotone"
        className="text-qsolar-muted mx-auto"
      />
      <p className="text-h3 text-qsolar-text">لا توجد نتائج للرمز «{query}»</p>
      <p className="text-body-sm text-qsolar-text-secondary">
        في {brandName} — جرب رمزاً آخر أو اختر «جميع الماركات»
      </p>
    </div>
  );
}
