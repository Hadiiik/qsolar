import { Heart } from "@phosphor-icons/react/dist/ssr";

export function AboutCard() {
  return (
    <div className="rounded-lg bg-qsolar-surface border border-qsolar-border p-5 space-y-3 text-center">
      <div
        className="w-14 h-14 mx-auto rounded-xl bg-qsolar-orange/10
                      flex items-center justify-center"
      >
        <span className="text-h2 font-bold text-qsolar-orange">Q</span>
      </div>
      <div className="space-y-1">
        <p className="text-h3 text-qsolar-text">QSolar</p>
        <p className="text-body-sm text-qsolar-text-secondary">
          مساعد ميداني لمهندسي الطاقة الشمسية
        </p>
      </div>
      <div className="flex items-center justify-center gap-3 text-caption pt-1">
        <a
          href="/privacy"
          className="text-qsolar-muted active:text-qsolar-text"
        >
          الخصوصية
        </a>
        <span className="text-qsolar-muted">•</span>
        <a href="/terms" className="text-qsolar-muted active:text-qsolar-text">
          الشروط
        </a>
        <span className="text-qsolar-muted">•</span>
        <a
          href="/support"
          className="text-qsolar-muted active:text-qsolar-text"
        >
          الدعم
        </a>
      </div>
      <p className="text-caption text-qsolar-muted flex items-center justify-center gap-1 pt-2">
        © 2026 QSolar • صُنع بـ
        <Heart size={10} weight="fill" className="text-qsolar-red" />
      </p>
    </div>
  );
}
