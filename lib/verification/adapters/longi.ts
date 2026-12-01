import type { BrandAdapter, VerificationResult } from "../types";

export const longiAdapter: BrandAdapter = {
  id: "longi",
  name: { ar: "لونجي", en: "LONGi" },
  icon: "SolarPanel", // تأكد من وجود أيقونة مناسبة في Phosphor
  productType: "panel",
  inputLabel: { ar: "الرقم التسلسلي (Module Code)", en: "Serial Number" },
  inputHint: { 
    ar: "مثال: LRDG04182250400506897", 
    en: "e.g., LRDG04182250400506897" 
  },

  async verify(input, signal): Promise<VerificationResult> {
    const serial = input.trim();
    
    // الكائن الأساسي في حال حدوث خطأ غير متوقع
    const base: VerificationResult = {
      status: "error",
      brand: "LONGi",
      brandId: "longi",
      serial,
      productType: "panel",
      timestamp: Date.now(),
    };

    try {
      // بناء رابط الـ API بناءً على الصور المرفقة
      const url = new URL("https://javacms-prod-us.longi.com/getQrInfo");
      url.searchParams.append("moduleCode", serial);
      url.searchParams.append("locale", "en");
      url.searchParams.append("_locale", "en");

      // استدعاء الـ API
      const res = await fetch(url.toString(), {
        method: "GET",
        signal, // لدعم إلغاء الطلب (Abort)
        headers: {
          "Accept": "application/json",
        },
      });

      // في حال كان هناك خطأ في الشبكة أو السيرفر (مثل 500 أو 404)
      if (!res.ok) {
        return {
          ...base,
          status: "error",
          message: "NETWORK_ERROR",
          raw: await res.text(),
        };
      }

      const data = await res.json();

      // 1. حالة النجاح (كما في الصورة الثالثة)
      if (data.success === true && data.code === "00000") {
        return {
          ...base,
          status: "success",
          model: data.content?.productionType, // LR5-72HGD-585M
          grade: data.content?.moduleLevel,    // A
          message: data.message,               // success
          raw: data,
        };
      }

      // 2. حالة الفشل (الرقم غير موجود / مزيف - كما في الصورة الرابعة)
      if (data.success === false) {
        return {
          ...base,
          status: "failed",
          message: data.message || "FAKE", // "The component code is not available."
          raw: data,
        };
      }

      // في حال رجع رد غير متوقع
      return { ...base, status: "error", message: "UNKNOWN_RESPONSE", raw: data };

    } catch (err) {
      // معالجة إلغاء الطلب
      if ((err as Error).name === "AbortError") {
        return { ...base, status: "error", message: "ABORTED" };
      }
      // معالجة أخطاء الشبكة
      return { ...base, status: "error", message: "NETWORK_ERROR" };
    }
  },
};