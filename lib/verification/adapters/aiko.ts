import type { BrandAdapter, VerificationResult } from "../types";

const BRAND = "AIKO";
const BRAND_ID = "aiko";

export const aikoAdapter: BrandAdapter = {
  id: BRAND_ID,
  name: { ar: "أيكو", en: "AIKO" },
  icon: "Sun",
  productType: "panel",
  inputLabel: { ar: "رقم Lot ID", en: "Lot ID" },
  inputHint: {
    ar: "الصق رقم Lot ID من ملصق اللوح",
    en: "Paste the Lot ID from the panel label",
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
    return {
  ...base,
  status: "noservice",
  model: "خدمة التحقق متوقفة مؤقتاً من قِبل الشركة الأم (Aiko Solar). يرجى المحاولة لاحقاً.",
};

    // try {
    //   const res = await fetch(
    //     "https://verify.aikosolar.com/verify/component/getInfo",
    //     {
    //       method: "POST",
    //       signal,
    //       headers: { "Content-Type": "application/json", Accept: "application/json" },
    //       body: JSON.stringify({ lotId: serial }),
    //     }
    //   );

    //   if (!res.ok) {
    //     return { ...base, status: "error", message: "NETWORK_ERROR" };
    //   }

    //   const json = (await res.json()) as {
    //     code?: string;
    //     data?: {
    //       componentModel?: string;
    //       grade?: string;
    //       pmax?: number;
    //       voc?: number;
    //       isc?: number;
    //       vmp?: number;
    //       imp?: number;
    //     } | null;
    //   };

    //   const data = json.data;
    //   if (json.code !== "200" || !data?.componentModel) {
    //     return { ...base, status: "failed", message: "FAKE", raw: json };
    //   }
    //   // console.log(json)

    //   return {
    //     ...base,
    //     status: "success",
    //     model: data.componentModel,
    //     grade: data.grade,
    //     productType: "Module",
    //     specs: {
    //       pmax: data.pmax,
    //       voc: data.voc,
    //       isc: data.isc,
    //       vmp: data.vmp,
    //       imp: data.imp,
    //     },
    //     raw: json,
    //   };
    // } catch (err) {
    //   if ((err as Error).name === "AbortError") {
    //     return { ...base, status: "error", message: "ABORTED" };
    //   }
    //   return { ...base, status: "error", message: "NETWORK_ERROR" };
    // }
  },
};