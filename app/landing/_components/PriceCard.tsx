import { PRICE } from "./constants";

export default function PriceCard() {
  const discount = Math.round((1 - PRICE.now / PRICE.before) * 100);

  return (
    <section
      aria-labelledby="price-title"
      className="mx-6 rounded-lg bg-qsolar-surface border border-qsolar-border p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-qsolar-orange-soft text-qsolar-orange text-caption font-medium">
          عرض إطلاق
        </span>
        <span className="text-caption text-qsolar-text-secondary tabular-nums">
          خصم {discount}%
        </span>
      </div>

      <h2 id="price-title" className="sr-only">
        سعر التطبيق
      </h2>

      <div className="flex items-baseline gap-3">
        <span
          className="text-display font-bold text-qsolar-orange tabular-nums"
          dir="ltr"
        >
          ${PRICE.now}
        </span>
        <span
          className="text-body-sm text-qsolar-muted line-through tabular-nums"
          dir="ltr"
        >
          ${PRICE.before}
        </span>
      </div>

      <p className="text-body-sm text-qsolar-text-secondary leading-relaxed">
        كود تفعيل دائم — دفعة واحدة، لا اشتراك سنوي.
      </p>
    </section>
  );
}
