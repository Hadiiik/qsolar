/**
 * الشكل الموحد لنتيجة التحقق — كل adapter يجب أن يُرجع هذا.
 * DESIGN: لا تغيّر هذا الشكل بدون مراجعة كل الـ adapters.
 */

export type VerificationStatus = "success" | "failed" | "error"| "noservice";

export type VerificationSpecs = {
  pmax?: number | string;
  voc?: number | string;
  isc?: number | string;
  vmp?: number | string;
  imp?: number | string;
  [key: string]: number | string | undefined;
};

export type VerificationResult = {
  status: VerificationStatus;
  brand: string;                    // "Trina" | "AIKO" — معروض
  brandId: string;                  // "trina" | "aiko" — داخلي
  serial: string;                   // ما أدخله المستخدم
  productType?: string;             // "Module" | "Inverter"
  model?: string;
  grade?: string;
  specs?: VerificationSpecs;
  message?: string;                 // رسالة خطأ (مترجمة) أو من API
  timestamp: number;
  raw?: unknown;                    // للتصحيح فقط — لا يُعرض
};

export type BrandAdapter = {
  id: string;
  name: { ar: string; en: string };
  /** اسم أيقونة Phosphor (مثلاً "SolarPanel") */
  icon: string;
  productType: "panel" | "inverter" | "battery";
  inputLabel: { ar: string; en: string };
  inputHint?: { ar: string; en: string };
  /**
   * يُستدعى على السيرفر فقط (Route Handler).
   * لا تستخدم fetch من العميل مباشرة — CORS.
   */
  verify: (input: string, signal?: AbortSignal) => Promise<VerificationResult>;
};