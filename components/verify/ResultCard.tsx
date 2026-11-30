"use client";

import {
  CheckCircle,
  XCircle,
  WifiSlash,
  ArrowCounterClockwise,
  ShieldCheck,
  Warning,
} from "@phosphor-icons/react";
import type { VerificationResult } from "@/lib/verification/types";

type Props = {
  result: VerificationResult;
  locale?: "ar" | "en";
  onRetry?: () => void;
};

const MESSAGES: Record<string, { ar: string; en: string }> = {
  FAKE: {
    ar: "هذا المنتج غير موجود في قاعدة بيانات الماركة الرسمية.",
    en: "This product is not in the brand's official database.",
  },
  NETWORK_ERROR: {
    ar: "تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.",
    en: "Could not connect to server. Check your internet connection.",
  },
  RATE_LIMIT: {
    ar: "تم إرسال طلبات كثيرة. يرجى الانتظار قليلاً.",
    en: "Too many requests. Please wait a moment.",
  },
  ABORTED: { ar: "تم إلغاء العملية.", en: "Operation cancelled." },
  SERIAL_REQUIRED: {
    ar: "يرجى إدخال الرقم التسلسلي للتحقق.",
    en: "Please enter the serial number to verify.",
  },
};

const SPEC_LABELS: Record<string, { ar: string; en: string }> = {
  pmax: { ar: "الاستطاعة القصوى", en: "Max Power" },
  voc: { ar: "جهد الدائرة المفتوحة", en: "Open Circuit Voltage" },
  isc: { ar: "تيار القصر", en: "Short Circuit Current" },
  vmp: { ar: "جهد القدرة القصوى", en: "Voltage at Pmax" },
  imp: { ar: "تيار القدرة القصوى", en: "Current at Pmax" },
};

const SPEC_UNITS: Record<string, string> = {
  pmax: "W",
  voc: "V",
  isc: "A",
  vmp: "V",
  imp: "A",
};

const SPEC_ORDER = ["pmax", "voc", "isc", "vmp", "imp"];

export default function ResultCard({ result, locale = "ar", onRetry }: Props) {
  const isSuccess = result.status === "success";
  const isFailed = result.status === "failed";
  const isError = result.status === "error";

  const getStatusConfig = () => {
    if (isSuccess) {
      return {
        icon: ShieldCheck,
        title: locale === "ar" ? "أصلي ومعتمد" : "Genuine & Verified",
        // تدرّج متحرك بدل اللون الواحد
        headerBg:
          "bg-[linear-gradient(120deg,rgba(34,197,94,0.18),rgba(34,197,94,0.06),rgba(34,197,94,0.18))] bg-[length:200%_200%] animate-[gradientShift_6s_ease_infinite]",
        borderClass: "border-qsolar-green/25",
        textClass: "text-qsolar-green",
        iconBg: "bg-qsolar-green/15 ring-1 ring-qsolar-green/30",
        pulseClass: "animate-[softPulse_2.5s_ease-in-out_infinite]",
        glowColor: "rgba(34,197,94,0.35)",
      };
    }
    if (isFailed) {
      return {
        icon: XCircle,
        title: locale === "ar" ? "غير معتمد" : "Not Certified",
        headerBg:
          "bg-[linear-gradient(120deg,rgba(239,68,68,0.18),rgba(239,68,68,0.06),rgba(239,68,68,0.18))] bg-[length:200%_200%] animate-[gradientShift_6s_ease_infinite]",
        borderClass: "border-qsolar-red/25",
        textClass: "text-qsolar-red",
        iconBg: "bg-qsolar-red/15 ring-1 ring-qsolar-red/30",
        pulseClass: "",
        glowColor: "rgba(239,68,68,0.35)",
      };
    }
    return {
      icon: Warning,
      title: locale === "ar" ? "تعذر التحقق" : "Verification Failed",
      headerBg:
        "bg-[linear-gradient(120deg,rgba(234,179,8,0.18),rgba(234,179,8,0.06),rgba(234,179,8,0.18))] bg-[length:200%_200%] animate-[gradientShift_6s_ease_infinite]",
      borderClass: "border-qsolar-yellow/25",
      textClass: "text-qsolar-yellow",
      iconBg: "bg-qsolar-yellow/15 ring-1 ring-qsolar-yellow/30",
      pulseClass: "",
      glowColor: "rgba(234,179,8,0.35)",
    };
  };

  const status = getStatusConfig();
  const Icon = status.icon;

  const helperMessage = isFailed
    ? locale === "ar"
      ? "تأكد من كتابة الرقم التسلسلي بشكل صحيح أو تواصل مع الدعم الفني."
      : "Double-check the serial number or contact support."
    : null;

  // عرض المواصفات بترتيب ثابت بدل الاعتماد على ترتيب البيانات الوارد من الخادم
  const specEntries =
    isSuccess && result.specs
      ? Object.entries(result.specs)
          .filter(([, v]) => v !== undefined && v !== null)
          .sort(([keyA], [keyB]) => {
            const indexA = SPEC_ORDER.indexOf(keyA);
            const indexB = SPEC_ORDER.indexOf(keyB);

            if (indexA === -1 && indexB === -1) return keyA.localeCompare(keyB);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
          })
      : [];

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-qsolar-border bg-qsolar-surface shadow-lg">
      {/* ===== 1. Status Header Block ===== */}
      <div
        className={`relative flex items-center gap-3 overflow-hidden px-5 py-4 ${status.headerBg} border-b ${status.borderClass}`}
      >
        {/* نمط شبكي خفيف جداً يضيف عمقاً بصرياً */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        {/* هالة ضوئية خلف الأيقونة */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-8 -start-6 h-24 w-24 rounded-full blur-2xl"
          style={{ background: status.glowColor }}
        />

        <div
          className={`relative flex h-10 w-10 items-center justify-center rounded-full ${status.iconBg} ${status.pulseClass}`}
        >
          <Icon size={24} weight="fill" className={status.textClass} />
        </div>
        <div className="relative">
          <h3 className={`text-lg font-bold ${status.textClass}`}>
            {status.title}
          </h3>
          {result.message && (
            <p className="text-xs opacity-90 mt-0.5">
              {MESSAGES[result.message]?.[locale] || result.message}
            </p>
          )}
        </div>
      </div>

      {/* ===== Content Body ===== */}
      <div className="p-5">
        {helperMessage && (
          <p className="mb-4 text-sm text-qsolar-text-secondary leading-relaxed">
            {helperMessage}
          </p>
        )}

        {/* ===== 2. Core Info Block ===== */}
        {(isSuccess || isFailed) && (
          <dl className="mb-6 divide-y divide-qsolar-border/40">
            <InfoRow
              label={locale === "ar" ? "الماركة" : "Brand"}
              value={result.brand}
              highlight
            />
            <InfoRow
              label={locale === "ar" ? "الرقم التسلسلي" : "Serial Number"}
              value={result.serial}
              mono
            />
            {result.model && (
              <InfoRow
                label={locale === "ar" ? "الطراز" : "Model"}
                value={result.model}
              />
            )}
            {result.grade && (
              <InfoRow
                label={locale === "ar" ? "الدرجة / التصنيف" : "Grade"}
                value={result.grade}
              />
            )}
          </dl>
        )}

        {/* ===== 3. Specs Grid ===== */}
        {isSuccess && specEntries.length > 0 && (
          <details className="group">
            <summary className="mb-3 cursor-pointer list-none text-sm font-semibold text-qsolar-muted uppercase tracking-wider [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                {locale === "ar"
                  ? "المواصفات التقنية"
                  : "Technical Specifications"}
                <span
                  className="text-xs transition-transform group-open:rotate-180"
                  aria-hidden="true"
                >
                  ▾
                </span>
              </span>
            </summary>

            <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-qsolar-border/60">
              {specEntries.map(([key, value], index) => {
                const label = SPEC_LABELS[key]?.[locale] ?? key;
                const unit = SPEC_UNITS[key] ?? "";

                return (
                  <div
                    key={key}
                    className={`flex min-h-20 flex-col justify-center gap-1 px-4 py-3 ${
                      index % 2 === 0 ? "border-e border-qsolar-border/60" : ""
                    } ${index < specEntries.length - 1 ? "border-b border-qsolar-border/60" : ""}`}
                  >
                    <span className="text-xs leading-tight text-qsolar-muted">
                      {label}
                    </span>
                    <span className="text-sm font-semibold text-qsolar-text tabular-nums">
                      {value}{" "}
                      {unit && (
                        <span className="text-xs font-normal text-qsolar-muted">
                          {unit}
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </details>
        )}

        {/* ===== 4. Action Button ===== */}
        {isError && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-qsolar-surface-hover py-3 text-sm font-semibold text-qsolar-text transition-colors hover:bg-qsolar-border-strong active:scale-[0.98]"
          >
            <ArrowCounterClockwise size={18} />
            {locale === "ar" ? "إعادة المحاولة" : "Try Again"}
          </button>
        )}
      </div>

      {/* ===== Keyframes ===== */}
      <style jsx global>{`
        @keyframes gradientShift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        @keyframes softPulse {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.35);
          }
          50% {
            box-shadow: 0 0 0 6px rgba(34, 197, 94, 0);
          }
        }
      `}</style>
    </div>
  );
}

// ===== Sub-component =====
function InfoRow({
  label,
  value,
  highlight = false,
  mono = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between py-2.5">
      <dt className="text-sm text-qsolar-muted">{label}</dt>
      <dd
        className={`text-sm dir-auto ${highlight ? "font-bold text-qsolar-text" : "text-qsolar-text"} ${mono ? "font-mono tracking-wide" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}
