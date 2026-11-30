import type { BrandAdapter, VerificationResult } from "../types";

/**
 * نموذج لإضافة ماركة جديدة.
 * 1. انسخ هذا الملف إلى `<brand-id>.ts`
 * 2. املأ الحقول
 * 3. سجّل الـ adapter في registry.ts
 */

export const templateAdapter: BrandAdapter = {
  id: "template",
  name: { ar: "الاسم بالعربية", en: "Name in English" },
  icon: "Package",                     // من Phosphor
  productType: "panel",
  inputLabel: { ar: "الرقم التسلسلي", en: "Serial Number" },

  async verify(input, signal): Promise<VerificationResult> {
    const serial = input.trim();
    const base: VerificationResult = {
      status: "error",
      brand: "Template",
      brandId: "template",
      serial,
      timestamp: Date.now(),
    };

    try {
      // 1. استدعِ API الماركة (signal للـ abort)
      // const res = await fetch(url, { signal, ... });

      // 2. ترجم الرد إلى VerificationResult الموحد
      // if (success) return { ...base, status: "success", model, grade, specs };
      // if (not-found) return { ...base, status: "failed", message: "FAKE" };
      // if (error) return { ...base, status: "error", message: "NETWORK_ERROR" };

      return { ...base, status: "error", message: "NETWORK_ERROR" };
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return { ...base, status: "error", message: "ABORTED" };
      }
      return { ...base, status: "error", message: "NETWORK_ERROR" };
    }
  },
};