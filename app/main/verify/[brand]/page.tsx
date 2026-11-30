"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Spinner, ShieldCheck } from "@phosphor-icons/react";
import { getAdapter } from "@/lib/verification/registry";
import type { VerificationResult } from "@/lib/verification/types";
import SerialInput, {
  type SerialInputHandle,
} from "@/components/verify/SerialInput";
import ResultCard from "@/components/verify/ResultCard";

export default function VerifyBrandPage() {
  const params = useParams<{ brand: string }>();
  const adapter = getAdapter(params.brand);
  const locale = "ar" as const;

  const [serial, setSerial] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const inputRef = useRef<SerialInputHandle>(null);
  const abortRef = useRef<AbortController | null>(null);

  // إلغاء أي طلب معلق عند مغادرة الصفحة
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const runVerify = useCallback(async () => {
    if (!adapter) return;
    const value = serial.trim();
    if (!value || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`/api/v1/verify/${adapter.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: value }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as {
          message?: string;
        };
        setResult({
          status: "error",
          brand: adapter.name[locale],
          brandId: adapter.id,
          serial: value,
          timestamp: Date.now(),
          message: errBody.message ?? "NETWORK_ERROR",
        });
        return;
      }

      const data = (await res.json()) as VerificationResult;
      setResult(data);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setResult({
        status: "error",
        brand: adapter.name[locale],
        brandId: adapter.id,
        serial: value,
        timestamp: Date.now(),
        message: "NETWORK_ERROR",
      });
    } finally {
      setLoading(false);
    }
  }, [adapter, serial, loading, locale]);

  if (!adapter) {
    return (
      <div className="mx-auto max-w-lg p-6">
        <p className="text-body text-qsolar-text">
          {locale === "ar" ? "ماركة غير معروفة" : "Unknown brand"}
        </p>
        <Link
          href="/main/verify"
          className="mt-4 inline-flex h-12 items-center gap-2 rounded-md bg-qsolar-surface px-4 text-body-sm font-semibold text-qsolar-text"
        >
          <ArrowRight size={18} />
          {locale === "ar" ? "رجوع" : "Back"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 p-6">
      {/* Header */}
      <header className="flex items-center gap-3">
        <Link
          href="/main/verify"
          aria-label={locale === "ar" ? "رجوع" : "Back"}
          className="flex h-10 w-10 items-center justify-center rounded-full text-qsolar-text-secondary transition-colors duration-200 hover:bg-qsolar-surface-2 active:scale-95 touch-manipulation"
        >
          <ArrowRight size={22} className="rtl:rotate-180" />
        </Link>
        <div className="flex flex-col">
          <h1 className="text-h2 font-bold text-qsolar-text">
            {adapter.name[locale]}
          </h1>
          <p className="text-caption text-qsolar-muted">
            {locale === "ar"
              ? "التحقق من الأصالة"
              : "Authenticity verification"}
          </p>
        </div>
      </header>

      {/* Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runVerify();
        }}
        className="flex flex-col gap-4"
      >
        <SerialInput
          ref={inputRef}
          value={serial}
          onChange={(v) => {
            setSerial(v);
            if (result) setResult(null);
          }}
          placeholder={locale === "ar" ? "مثال: TSM-XXXXXX" : "e.g. TSM-XXXXXX"}
          disabled={loading}
          label={adapter.inputLabel[locale]}
          hint={adapter.inputHint?.[locale]}
        />

        <button
          type="submit"
          disabled={loading || !serial.trim()}
          className="flex h-12 items-center justify-center gap-2 rounded-md bg-qsolar-orange px-6 text-body font-semibold text-qsolar-bg transition-colors duration-200 ease-ios hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 touch-manipulation"
        >
          {loading ? (
            <>
              <Spinner size={20} className="animate-spin" />
              {locale === "ar" ? "جار التحقق..." : "Verifying..."}
            </>
          ) : (
            <>
              <ShieldCheck size={20} weight="fill" />
              {locale === "ar" ? "تحقق" : "Verify"}
            </>
          )}
        </button>
      </form>

      {/* Result */}
      {result && (
        <ResultCard
          result={result}
          locale={locale}
          onRetry={result.status === "error" ? runVerify : undefined}
        />
      )}
    </div>
  );
}
