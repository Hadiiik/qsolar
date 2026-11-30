import type { BrandAdapter, VerificationResult } from "../types";

const BRAND = "Trina";
const BRAND_ID = "trina";

function isEmpty(v: unknown): boolean {
  return v === null || v === undefined || (typeof v === "string" && v.trim() === "");
}

export const trinaAdapter: BrandAdapter = {
  id: BRAND_ID,
  name: { ar: "ترينا", en: "Trina" },
  icon: "SolarPanel",
  productType: "panel",
  inputLabel: { ar: "الرقم التسلسلي (SN)", en: "Serial Number (SN)" },
  inputHint: {
    ar: "الصق الرقم التسلسلي من ملصق اللوح",
    en: "Paste the serial number from the panel label",
  },

  async verify(input, signal) {
    const serial = input.trim();
    const base: VerificationResult = {
      status: "error",
      brand: BRAND,
      brandId: BRAND_ID,
      serial,
      timestamp: Date.now(),
    };

    try {
      const res = await fetch(
        `https://customerserviceapi.trinasolar.com/recaptcha/mes/module/query?sn=${encodeURIComponent(serial)}`,
        { signal, headers: { Accept: "application/json" } }
      );

      if (res.status === 500) {
        return { ...base, status: "error", message: "RATE_LIMIT" };
      }
      if (!res.ok) {
        return { ...base, status: "error", message: "NETWORK_ERROR" };
      }

      const json = (await res.json()) as {
        code?: number;
        data?: Array<{
          serialNo?: string;
          moduleType?: string;
          grade?: string;
          queryTime?: string;
        }>;
      };

      if (json.code !== 200) {
        return { ...base, status: "error", message: "NETWORK_ERROR", raw: json };
      }

      const item = json.data?.[0];
      if (!item || (isEmpty(item.grade) && isEmpty(item.moduleType))) {
        return { ...base, status: "failed", message: "FAKE", raw: json };
      }

      return {
        ...base,
        status: "success",
        serial: item.serialNo ?? serial,
        model: item.moduleType,
        grade: item.grade,
        productType: "Module",
        raw: json,
      };
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return { ...base, status: "error", message: "ABORTED" };
      }
      return { ...base, status: "error", message: "NETWORK_ERROR" };
    }
  },
};