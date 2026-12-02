// DESIGN-EXCEPTION: landing page uses root scroll (marketing page, not app shell)

export const WHATSAPP_NUMBER = "963XXXXXXXXX"; // TODO: ضع رقم الدعم الفني الحقيقي
export const WHATSAPP_MESSAGE = encodeURIComponent(
  "السلام عليكم، أرغب في الحصول على كود تفعيل QSolar Next-Gen (عرض $32 بدلاً من $50)."
);
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`;

export const PRICE = { now: 32, before: 50 };
export const APP_VERSION = "2.2.0";
export const APP_UPDATED = "2 ديسمبر 2026";
export const PRIVACY_URL = "/privacy"; // TODO: عدّل للمسار الفعلي
export const APP_ICON = "/qsolar_logo.webp"; // ضعه في /public/

export const SCREENSHOTS = [
  { src: "/screenshots/1.png", alt: "لوحة التحكم — نظرة سريعة على آخر العمليات" },
  { src: "/screenshots/2.png", alt: "الحاسبة — تصميم نظام شمسي بخطوات واضحة" },
  { src: "/screenshots/3.png", alt: "الدليل — تشخيص الأعطال بالكود والوصف" },
  { src: "/screenshots/4.png", alt: "التحقق — بوابة ضمان الألواح بالسيريال" },
] as const;

export const TECH_INFO = [
  { label: "الإصدار",   value: `v${APP_VERSION}` },
  { label: "آخر تحديث", value: APP_UPDATED },
  { label: "الفئة",     value: "أدوات / إنتاجية" },
  { label: "التوافق",   value: "Android 8+ · iOS 15+" },
  { label: "الترخيص",   value: "كود تفعيل دائم" },
  { label: "الخصوصية",  value: "بيانات محلية" },
] as const;

export const WHATS_NEW = [
  "تحسين أداء السكرول التلقائي على الشاشات الطويلة.",
  "دعم ماركة ألواح جديدة في بوابة التحقق من الضمان.",
  "إصلاحات عامة في حاسبة الكابلات.",
] as const;

export const FAQ = [
  { q: "هل التطبيق يحتاج إنترنت؟",    a: "لا. يعمل بالكامل دون اتصال، وتُحفظ كل بياناتك محلياً على جهازك." },
  { q: "كيف أحصل على كود التفعيل؟",   a: "اضغط زر «الحصول على كود التفعيل» — يفتح واتساب برسالة جاهزة لفريق الدعم." },
  { q: "هل الترخيص دائم؟",            a: "نعم، دفعة واحدة وكود تفعيل دائم — لا اشتراك سنوي." },
  { q: "هل يعمل على iPhone؟",         a: "نعم. ثبّته من Safari: زر المشاركة ← «إضافة إلى الشاشة الرئيسية»." },
] as const;