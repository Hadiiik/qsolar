/**
 * فك ترميز رمز خلية LiFePO4 مكوّن من 24 خانة
 * وفق البنية العامة الشائعة (GB/T 34014-2017).
 *
 * تحذير:
 * - هذا التقسيم عام وليس بديلاً عن قاعدة بيانات الشركة المصنعة.
 * - حقول مثل "رمز المواصفات" و"تاريخ الإنتاج" قد تكون خاصة بكل مصنع.
 */

export interface DecodedLiFePO4CellCode {
  raw: string;
  normalized: string;

  manufacturer: {
    code: string;
    name?: string;
  };

  productType: {
    code: string;
    label: string;
  };

  batteryType: {
    code: string;
    label: string;
    isLiFePO4: boolean;
  };

  specificationCode: string;
  traceabilityCode: string;
  productionDateCode: string;
  serialNumber: string;

  warnings: string[];
}

const MANUFACTURERS: Record<string, string> = {
  // أمثلة معروفة فقط، وليست قائمة شاملة
  "04Q": "EVE Power / 亿纬锂能",
};

const PRODUCT_TYPES: Record<string, string> = {
  C: "Cell / خلية مفردة",
  M: "Module / وحدة",
  P: "Pack / حزمة طاقة",
};

const BATTERY_TYPES: Record<string, { label: string; isLiFePO4: boolean }> = {
  B: { label: "LiFePO4 / فوسفات حديد ليثيوم", isLiFePO4: true },
  E: { label: "Ternary / NMC / ثلاثي", isLiFePO4: false },
  // قد توجد رموز أخرى حسب الشركة المصنعة
};

export function decodeLiFePO4CellCode(
  code: string
): DecodedLiFePO4CellCode {
  const normalized = code.trim().toUpperCase().replace(/\s+/g, "");

  if (!/^[A-Z0-9]{24}$/.test(normalized)) {
    throw new Error(
      "رمز غير صالح: يجب أن يتكون من 24 خانة أبجدية رقمية بالإنجليزية فقط."
    );
  }

  // slices بنظام 0-based، لكن التعليقات بنظام 1-based
  const manufacturerCode = normalized.slice(0, 3);      // X1–X3
  const productTypeCode = normalized.slice(3, 4);       // X4
  const batteryTypeCode = normalized.slice(4, 5);       // X5
  const specificationCode = normalized.slice(5, 7);     // X6–X7
  const traceabilityCode = normalized.slice(7, 14);     // X8–X14
  const productionDateCode = normalized.slice(14, 17);  // X15–X17
  const serialNumber = normalized.slice(17, 24);        // X18–X24

  const warnings: string[] = [];

  const manufacturerName = MANUFACTURERS[manufacturerCode];
  if (!manufacturerName) {
    warnings.push(
      `رمز الشركة المصنعة "${manufacturerCode}" غير موجود في القائمة المحلية.`
    );
  }

  const productTypeLabel =
    PRODUCT_TYPES[productTypeCode] ?? "نوع منتج غير معروف في القائمة المحلية";

  if (!PRODUCT_TYPES[productTypeCode]) {
    warnings.push(
      `رمز نوع المنتج "${productTypeCode}" غير معروف في القائمة المحلية.`
    );
  }

  const batteryTypeInfo =
    BATTERY_TYPES[batteryTypeCode] ?? {
      label: "نوع كيمياء غير معروف في القائمة المحلية",
      isLiFePO4: false,
    };

  if (!BATTERY_TYPES[batteryTypeCode]) {
    warnings.push(
      `رمز نوع البطارية "${batteryTypeCode}" غير معروف في القائمة المحلية.`
    );
  }

  if (batteryTypeCode !== "B") {
    warnings.push(
      "وفق القواعد العامة، الرمز X5 = B يشير إلى LiFePO4. الرمز الحالي ليس B."
    );
  }

  warnings.push(
    "تاريخ الإنتاج (X15–X17) ورمز المواصفات (X6–X7) غالبًا خاصان بالشركة المصنعة، ولا يمكن فك تاريخهما بدقة دون قاعدة بيانات المصنع."
  );

  return {
    raw: code,
    normalized,

    manufacturer: {
      code: manufacturerCode,
      name: manufacturerName,
    },

    productType: {
      code: productTypeCode,
      label: productTypeLabel,
    },

    batteryType: {
      code: batteryTypeCode,
      label: batteryTypeInfo.label,
      isLiFePO4: batteryTypeInfo.isLiFePO4,
    },

    specificationCode,
    traceabilityCode,
    productionDateCode,
    serialNumber,
    warnings,
  };
}

// مثال استخدام:
const result = decodeLiFePO4CellCode("04QCB43K22701QF650537553");
console.log(result);