"use client";

// DESIGN-EXCEPTION: landing page uses root scroll (marketing page, not app shell)
import { useEffect, useState } from "react";
import Image from "next/image";
import {
//   Lightning,
  WhatsappLogo,
  Copy,
  Check,
  SolarPanel,
  Calculator,
  BatteryCharging,
  WarningCircle,
  ShieldCheck,
  WifiSlash,
} from "@phosphor-icons/react";
import { PRICE, APP_VERSION, APP_ICON, WHATSAPP_URL, APP_UPDATED, WHATS_NEW, TECH_INFO, PRIVACY_URL } from "./landing/_components/constants";
import FaqAccordion from "./landing/_components/FaqAccordion";
import InstallButton from "./landing/_components/InstallButton";
import ScreenshotGallery from "./landing/_components/ScreenshotGallery";


const FEATURES = [
  {
    Icon: SolarPanel,
    title: "مصمم شمسي متكامل",
    desc: "4 خطوات: مكونات، إعدادات، أجهزة، نتائج.",
  },
  {
    Icon: Calculator,
    title: "حاسبة كابلات دقيقة",
    desc: "المقطع، الطول، الهبوط — بشفافية كاملة.",
  },
  {
    Icon: BatteryCharging,
    title: "شحن البطاريات",
    desc: "زمن الشحن، التيار، معاملات الأمان.",
  },
  {
    Icon: WarningCircle,
    title: "دليل أعطال ذكي",
    desc: "بحث بالكود أو الوصف أو الحل.",
  },
  {
    Icon: ShieldCheck,
    title: "تحقق من الضمان",
    desc: "ألواح Trina، AIKO، وغيرها بالسيريال.",
  },
  {
    Icon: WifiSlash,
    title: "يعمل دون إنترنت",
    desc: "كل بياناتك محفوظة محلياً دائماً.",
  },
] as const;

export default function LandingPage() {
  const [standalone, setStandalone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  useEffect(() => {
    const sa =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setStandalone(sa);
  }, []);

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* متصفح قديم — تجاهل */
    }
  };

  const discount = Math.round((1 - PRICE.now / PRICE.before) * 100);

  return (
    <div className="min-h-dvh bg-qsolar-bg text-qsolar-text">
      {/* Banner: standalone → يُنصح بالمتصفح */}
      {standalone && !noticeDismissed && (
        <div className="sticky top-0 z-50 bg-qsolar-yellow-soft border-b border-qsolar-yellow/20 px-4 py-2 flex items-center gap-3 text-caption text-qsolar-yellow">
          <span className="flex-1 leading-relaxed">
            أنت تستعرض الصفحة داخل التطبيق — افتحها في المتصفح للحصول على
            التجربة الكاملة.
          </span>
          <button
            type="button"
            onClick={copyUrl}
            className="shrink-0 h-8 px-3 rounded-full bg-qsolar-surface border border-qsolar-border-strong text-caption font-medium inline-flex items-center gap-1.5 active:scale-[0.95] transition-transform duration-150 ease-ios touch-manipulation"
          >
            {copied ? (
              <>
                <Check size={12} weight="bold" /> تم النسخ
              </>
            ) : (
              <>
                <Copy size={12} weight="bold" /> نسخ الرابط
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setNoticeDismissed(true)}
            aria-label="إغلاق التنبيه"
            className="shrink-0 h-8 w-8 rounded-full hover:bg-white/5 active:scale-[0.9] transition-transform duration-150 ease-ios touch-manipulation flex items-center justify-center"
          >
            ×
          </button>
        </div>
      )}

      {/* Header: بسيط جداً */}
      <header className="sticky top-0 z-40 bg-qsolar-bg/85 backdrop-blur-xl backdrop-saturate-150 border-b border-qsolar-border">
        <div className="max-w-3xl mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* <Lightning size={16} weight="fill" className="text-qsolar-orange" /> */}
            <span className="text-body-sm font-bold">QSolar</span>
          </div>
          <bdi className="text-caption text-qsolar-text-secondary tabular-nums">
            v{APP_VERSION}
          </bdi>
        </div>
      </header>

      <main className="max-w-3xl mx-auto pb-12">
        {/* ───── App Header (Play Store style) ───── */}
        <section className="px-6 pt-6 space-y-4">
          <div className="flex items-start gap-4">
            <Image
              src={APP_ICON}
              alt="أيقونة تطبيق QSolar Next-Gen"
              width={88}
              height={88}
              priority
              className="rounded-[20px] shrink-0 border border-qsolar-border"
            />
            <div className="flex-1 min-w-0 pt-1">
              <h1 className="text-h1 font-bold leading-tight">
                QSolar Next-Gen
              </h1>
              <p className="text-body-sm text-qsolar-text-secondary mt-1.5 leading-relaxed">
                أدوات وإنتاجية · <bdi>QSolar</bdi>
              </p>
            </div>
          </div>

          {/* Stats row: فواصل عمودية رقيقة */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-body-sm text-qsolar-text-secondary">
            <bdi className="font-semibold text-qsolar-text tabular-nums">
              v{APP_VERSION}
            </bdi>
            <span aria-hidden className="h-3 w-px bg-qsolar-border" />
            <span>
              <bdi>Android</bdi> · <bdi>iOS</bdi>
            </span>
            <span aria-hidden className="h-3 w-px bg-qsolar-border" />
            <span>دون إنترنت</span>
          </div>

          {/* Tagline */}
          <p className="text-body text-qsolar-text leading-relaxed">
            نظام تشغيل ميداني متكامل لمهندسي وفنيي الطاقة الشمسية — تصميم،
            تشخيص، تحقق، وكل شيء دون إنترنت.
          </p>

          <a
            href="https://qaddour-group.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
          >
            <span className="relative w-6 h-6 shrink-0">
              <Image
                src="/qaddourgrouplogo.png"
                alt="Qaddour Group Logo"
                fill
                className="object-contain"
              />
            </span>
            <span className="text-xs font-medium text-qsolar-text-secondary tracking-wide">
              A Qaddour Group Enterprises Product
            </span>
          </a>

          {/* Primary CTA */}
          <div className="pt-1">
            <InstallButton />

            {/* Secondary: رابط واتساب نصي — لا كتلة ضخمة */}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex w-full min-h-[44px] items-center justify-center gap-1.5 text-body-sm font-medium text-qsolar-blue hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange rounded touch-manipulation"
            >
              <WhatsappLogo size={16} weight="fill" />
              الحصول على كود التفعيل
            </a>
          </div>

          {/* Price strip: شريط أفقي رفيع، لا بطاقة */}
          <div className="pt-3 pb-4 border-y border-qsolar-border space-y-1">
            <div className="flex items-baseline gap-2.5">
              <bdi className="text-h2 font-bold text-qsolar-orange tabular-nums">
                ${PRICE.now}
              </bdi>
              <bdi className="text-body-sm text-qsolar-muted line-through tabular-nums">
                ${PRICE.before}
              </bdi>
              <span className="px-1.5 py-0.5 rounded-full bg-qsolar-orange-soft text-qsolar-orange text-caption font-semibold tabular-nums">
                -{discount}%
              </span>
            </div>
            <p className="text-caption text-qsolar-text-secondary leading-relaxed">
              دفعة واحدة · كود تفعيل دائم بدون اشتراك سنوي
            </p>
          </div>
        </section>

        {/* ───── Screenshots ───── */}
        <div className="py-6 border-t border-qsolar-border">
          <ScreenshotGallery />
        </div>

        {/* ───── About ───── */}
        <section className="px-6 py-6 space-y-3 border-t border-qsolar-border">
          <h2 className="text-h2 font-semibold">حول التطبيق</h2>
          <p className="text-body text-qsolar-text-secondary leading-relaxed">
            QSolar Next-Gen نظام تشغيل ميداني مبني من الصفر لمهندسي وفنيي الطاقة
            الشمسية. من تصميم الأنظمة إلى تشخيص الأعطال والتحقق من الضمانات — كل
            ذلك بواجهة داكنة هادئة، أزرار ميدانية، وبيانات محفوظة محلياً دون
            الحاجة لإنترنت.
          </p>
        </section>

        {/* ───── Features: قائمة مسطحة ───── */}
        <section className="px-6 py-6 space-y-3 border-t border-qsolar-border">
          <h2 className="text-h2 font-semibold">الميزات الرئيسية</h2>
          <ul className="divide-y divide-qsolar-border">
            {FEATURES.map((f) => {
              const Icon = f.Icon;
              return (
                <li key={f.title} className="flex items-start gap-3 py-3">
                  <Icon
                    size={20}
                    weight="regular"
                    className="mt-0.5 shrink-0 text-qsolar-orange"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-body font-semibold text-qsolar-text leading-snug">
                      {f.title}
                    </h3>
                    <p className="text-body-sm text-qsolar-text-secondary mt-0.5 leading-relaxed">
                      {f.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ───── What's new ───── */}
        <section className="px-6 py-6 space-y-3 border-t border-qsolar-border">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-h2 font-semibold">ما الجديد</h2>
            <span className="text-caption text-qsolar-text-secondary tabular-nums">
              {APP_UPDATED}
            </span>
          </div>
          <ul className="space-y-2 text-body-sm text-qsolar-text-secondary leading-relaxed">
            {WHATS_NEW.map((line) => (
              <li key={line} className="flex gap-2.5">
                <span
                  className="text-qsolar-orange shrink-0 leading-relaxed"
                  aria-hidden
                >
                  •
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ───── App info: key-value مسطح، لا صندوق ───── */}
        <section className="px-6 py-6 space-y-4 border-t border-qsolar-border">
          <h2 className="text-h2 font-semibold">معلومات التطبيق</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            {TECH_INFO.map((t) => (
              <div key={t.label}>
                <dt className="text-caption text-qsolar-text-secondary mb-0.5">
                  {t.label}
                </dt>
                <dd className="text-body-sm font-semibold text-qsolar-text">
                  <bdi>{t.value}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ───── FAQ: أكورديون مسطح ───── */}
        <FaqAccordion />

        {/* ───── Footer ───── */}
        <footer className="px-6 py-8 text-center space-y-2 border-t border-qsolar-border">
          <p className="text-caption text-qsolar-text-secondary leading-relaxed">
            بالحصول على كود التفعيل، فإنك توافق على{" "}
            <a
              href={PRIVACY_URL}
              className="text-qsolar-blue underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange rounded"
            >
              سياسة الخصوصية
            </a>
            .
          </p>
          <a
            href="https://qaddour-group.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 hover:opacity-80 transition-opacity cursor-pointer mt-2"
          >
            <span className="relative w-6 h-6 shrink-0">
              <Image
                src="/qaddourgrouplogo.png"
                alt="Qaddour Group Logo"
                fill
                className="object-contain"
              />
            </span>
            <span className="text-xs font-medium text-qsolar-text-secondary tracking-wide">
              A Qaddour Group Enterprises Product
            </span>
          </a>
          <p className="text-caption text-qsolar-muted tabular-nums">
            © 2026 QSolar
          </p>
        </footer>
      </main>
    </div>
  );
}
