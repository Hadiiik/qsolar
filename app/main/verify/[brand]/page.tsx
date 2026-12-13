"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  Spinner,
  ShieldCheck,
  GlobeHemisphereWest,
  Barcode,
  QrCode, // أيقونة الـ QR
} from "@phosphor-icons/react";
import { getAdapter } from "@/lib/verification/registry";
import type { VerificationResult } from "@/lib/verification/types";
import SerialInput, {
  type SerialInputHandle,
} from "@/components/verify/SerialInput";
import ResultCard from "@/components/verify/ResultCard";
import { CountrySelect } from "@/components/CountrySelect";
import { saveVerificationToHistory } from "@/lib/db";
import BarcodeScannerModal from "@/components/verify/BarcodeScannerModal";
import QrScannerModal from "@/components/verify/QrScannerModal"; // تأكد من مسار مكون الـ QR

export default function VerifyBrandPage() {
  const params = useParams<{ brand: string }>();
  const adapter = getAdapter(params.brand);
  const locale = "ar" as const;

  const [serial, setSerial] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [countryCode, setCountryCode] = useState("SY");

  // حالة للتحكم في ظهور الماسح
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const inputRef = useRef<SerialInputHandle>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isJinko = adapter?.id.toLowerCase() === "jinko";
  // التحقق مما إذا كان النوع بطارية (أو إذا كان الـ id هو lifepo4)
  const isBattery =
    adapter?.productType === "battery" ||
    adapter?.id.toLowerCase() === "lifepo4";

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

    const finalInput = isJinko ? `${value}, ${countryCode}` : value;

    try {
      const res = await fetch(`/api/v1/verify/${adapter.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: finalInput }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as {
          message?: string;
        };
        const errorResult: VerificationResult = {
          status: "error",
          brand: adapter.name[locale],
          brandId: adapter.id,
          serial: value,
          timestamp: Date.now(),
          message: errBody.message ?? "NETWORK_ERROR",
        };
        setResult(errorResult);
        await saveVerificationToHistory(errorResult);
        return;
      }

      const data = (await res.json()) as VerificationResult;
      setResult(data);
      await saveVerificationToHistory(data);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;

      const networkErrorResult: VerificationResult = {
        status: "error",
        brand: adapter.name[locale],
        brandId: adapter.id,
        serial: value,
        timestamp: Date.now(),
        message: "NETWORK_ERROR",
      };
      setResult(networkErrorResult);
      await saveVerificationToHistory(networkErrorResult);
    } finally {
      setLoading(false);
    }
  }, [adapter, serial, loading, locale, isJinko, countryCode]);

  const handleScanResult = (scannedSerial: string) => {
    setSerial(scannedSerial);
  };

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
              ? "فحص الأصالة والبيانات"
              : "Verify Authenticity & Data"}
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
          placeholder={
            locale === "ar" ? "أدخل الرقم التسلسلي" : "Enter serial number"
          }
          disabled={loading}
          label={adapter.inputLabel[locale]}
          hint={adapter.inputHint?.[locale]}
          endAdornment={
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              disabled={loading}
              className="p-1.5 text-qsolar-muted transition-colors hover:text-qsolar-orange"
              aria-label={isBattery ? "مسح رمز QR" : "مسح الباركود"}
            >
              {/* تبديل الأيقونة بناءً على نوع المنتج */}
              {isBattery ? (
                <QrCode size={22} weight="fill" />
              ) : (
                <Barcode size={22} weight="fill" />
              )}
            </button>
          }
        />

        {/* قائمة اختيار الدولة المخصصة */}
        {isJinko && (
          <div className="flex flex-col gap-2">
            <div className="flex flex-col px-1 gap-0.5">
              <label className="flex items-center gap-2 text-body-sm font-medium text-qsolar-text">
                <GlobeHemisphereWest size={18} className="text-qsolar-muted" />
                {locale === "ar" ? "دولة الشحن" : "Destination Country"}
              </label>
              <span className="text-caption text-qsolar-muted mr-6">
                {locale === "ar"
                  ? "الدولة التي تم بيع أو شحن الألواح إليها"
                  : "The country the panels were sold or shipped to"}
              </span>
            </div>

            <CountrySelect
              value={countryCode}
              onChange={setCountryCode}
              disabled={loading}
              locale={locale}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !serial.trim()}
          className="flex h-12 items-center justify-center gap-2 rounded-md bg-qsolar-orange px-6 text-body font-semibold text-qsolar-bg transition-colors duration-200 ease-ios hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 touch-manipulation mt-2"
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

      {/* مكونات المسح المشروطة */}
      {isBattery ? (
        <QrScannerModal
          isOpen={isScannerOpen}
          onClose={() => setIsScannerOpen(false)}
          onScan={handleScanResult}
        />
      ) : (
        <BarcodeScannerModal
          isOpen={isScannerOpen}
          onClose={() => setIsScannerOpen(false)}
          onScan={handleScanResult}
        />
      )}
    </div>
  );
}
