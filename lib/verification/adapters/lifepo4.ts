import type { BrandAdapter, VerificationResult } from "../types";

// دالة مساعدة لاستخراج القيمة من كود HTML الذي يعيده الموقع
function extractValue(html: string, label: string): string | undefined {
  const regex = new RegExp(`<dt>\\s*${label}:\\s*<\\/dt>\\s*<dd>([\\s\\S]*?)<\\/dd>`, "i");
  const match = html.match(regex);
  if (!match) return undefined;
  // تنظيف النص من أي وسوم HTML متبقية مثل الروابط
  return match[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export const evePowerAdapter: BrandAdapter = {
  id: "lifepo4",
  name: { ar: "خلايا LiFePO4", en: "LiFePO4 Cells" },
  icon: "Lightning",
  productType: "battery",
  inputLabel: { ar: "رمز الخلية (Code)", en: "Cell Code" },
  inputHint: {
    ar: "أدخل الرمز المطبوع على الخلية (مثال: 04QCB43K22701QF650537553)",
    en: "Enter the code printed on the cell",
  },

  async verify(input, signal): Promise<VerificationResult> {
    console.log("[lifepo4] verifying code:", input);
    
    // 1. تنظيف المدخلات من المسافات والشرطات القديمة
    let code = input.trim().toUpperCase().replace(/[\s-]+/g, "");

    // 2. تقسيم الرمز بالشكل الصحيح الذي يقبله الموقع (24 خانة)
    if (code.length === 24) {
      code = [
        code.slice(0, 3),   // 04Q
        code.slice(3, 5),   // CB
        code.slice(5, 10),  // 43K22
        code.slice(10, 15), // 701QF
        code.slice(15, 20), // 65053
        code.slice(20, 24)  // 7553
      ].join("-");
    }

    const base: VerificationResult = {
      status: "error",
      brand: "غير معروف",
      brandId: "غير معروف",
      serial: code,
      timestamp: Date.now(),
    };

    try {
      // 3. بناء الرابط باستخدام URLSearchParams
      const url = new URL("https://www.xihopower.com/index.php");
      url.searchParams.append("m", "decode");
      url.searchParams.append("f", "index");
      url.searchParams.append("v", "decode");
      url.searchParams.append("code", code);

      // 4. إرسال الطلب مع ترويسات متصفح كاملة
      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "Accept": "application/json, text/javascript, */*; q=0.01",
          "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
          "X-Requested-With": "XMLHttpRequest",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Referer": `https://www.xihopower.com/index.php?m=decode&f=index&code=${code}`,
          "Origin": "https://www.xihopower.com",
        },
        signal,
      });

      console.log("[lifepo4] response status:", res.status);

      if (!res.ok) {
        return { ...base, status: "error", message: "NETWORK_ERROR" };
      }

      const data = await res.json();
      console.log("[lifepo4] response data:", data);

      // 5. التحقق من الاستجابة
      if (data.code !== 200 || !data.res || data.res.includes("Invalid Request")) {
        return {
          ...base,
          status: "failed",
          message: "الرمز غير صحيح، أو الخادم رفض الطلب (Invalid Request)",
        };
      }

      const htmlContent = data.res;

      if (!htmlContent.includes("Code seems right.")) {
        return {
          ...base,
          status: "failed",
          message: "الرمز غير صحيح أو غير موجود",
        };
      }

      // 6. استخراج البيانات
      const manufacturer = extractValue(htmlContent, "Manufacturer");
      const productType = extractValue(htmlContent, "Product Type");
      const batteryType = extractValue(htmlContent, "Battery Type");
      const capacity = extractValue(htmlContent, "Nominal Capacity");
      const voltage = extractValue(htmlContent, "Nominal Voltage");
      const productionDate = extractValue(htmlContent, "Production Date");
      const website = extractValue(htmlContent, "Manufacturer Website");

      return {
        ...base,
        status: "success",
        brand: manufacturer || "EVE Power",
        productType: productType,
        specs: {
          // تم إضافة المصنع ونوع المنتج هنا
          "المصنع": manufacturer,
          "نوع المنتج": productType,
          "نوع البطارية": batteryType,
          "السعة الاسمية": capacity,
          "الجهد الاسمي": voltage,
          "تاريخ الإنتاج": productionDate,
          "موقع الشركة": website,
        },
        raw: data,
      };
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return { ...base, status: "error", message: "ABORTED" };
      }
      return { ...base, status: "error", message: "NETWORK_ERROR" };
    }
  },
};