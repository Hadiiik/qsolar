"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  WhatsappLogo,
  ArrowLeft as ArrowRight, // تم استخدام السهم لليسار ليتناسب مع اتجاه اللغة العربية
  WarningCircle,
  CheckCircle,
  ClipboardText,
} from "@phosphor-icons/react";
import { getDeviceFingerprint } from "@/lib/device-fingerprint";

export default function ActivationPage() {
  const router = useRouter();

  // States
  const [code, setCode] = useState("");
  const [deviceId, setDeviceId] = useState<string>("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "error" | "success"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [canPaste, setCanPaste] = useState(false);

  // 1. جلب بصمة الجهاز عند تحميل الصفحة
  useEffect(() => {
    let isMounted = true;

    const initFingerprint = async () => {
      try {
        const id = await getDeviceFingerprint();
        if (isMounted && id) {
          setDeviceId(id);
        }
      } catch (err) {
        console.error("Fingerprint error:", err);
      }
    };

    initFingerprint();

    // التحقق المبدئي من الحافظة
    checkClipboardPermission();

    return () => {
      isMounted = false;
    };
  }, []);

  // دالة مساعدة للتحقق من صلاحية الحافظة
  const checkClipboardPermission = async () => {
    try {
      if (navigator.clipboard && navigator.permissions) {
        const permissionStatus = await navigator.permissions.query({
          name: "clipboard-read" as PermissionName,
        });

        const updatePasteState = () => {
          navigator.clipboard
            .readText()
            .then((text) => {
              setCanPaste(Boolean(text && text.length > 0));
            })
            .catch(() => setCanPaste(false));
        };

        if (permissionStatus.state === "granted") {
          updatePasteState();
        } else if (permissionStatus.state === "prompt") {
          // في حالة الطلب، نحاول القراءة وإذا قبل المستخدم سيتم التحديث
          updatePasteState();
        }

        // مراقبة تغيير الصلاحية
        permissionStatus.onchange = updatePasteState;
      }
    } catch (err) {
      // المتصفح لا يدعم هذه الميزة، نتجاهل الخطأ
    }
  };

  // التعامل مع الإدخال
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "");
    setCode(val);

    if (status === "error") setStatus("idle");

    // إظهار/إخفاء زر اللصق بناءً على محتوى الحقل
    if (val.length === 0) {
      // إذا أصبح الحقل فارغاً، نتحقق مجدداً من الحافظة
      navigator.clipboard
        ?.readText()
        .then((text) => setCanPaste(Boolean(text)))
        .catch(() => setCanPaste(false));
    } else {
      setCanPaste(false);
    }
  };

  // دالة اللصق
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        const cleanText = text.toUpperCase().replace(/[^A-Z0-9-]/g, "");
        setCode(cleanText);
        setCanPaste(false);
        if (status === "error") setStatus("idle");
      }
    } catch (err) {
      console.error("Failed to paste:", err);
    }
  };

  const handleActivate = async () => {
    // التحقق من وجود بصمة جهاز قبل الإرسال
    if (!deviceId) {
      setStatus("error");
      setErrorMsg("جاري تجهيز معرف الجهاز، يرجى الانتظار لحظة...");
      return;
    }

    if (code.length < 8) {
      setStatus("error");
      setErrorMsg("الكود غير صحيح، تأكد من إدخال 8 خانات على الأقل");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const response = await fetch("/api/v1/activate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: code,
          deviceId: deviceId, // إرسال البصمة الحقيقية هنا
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "SERVER_ERROR");
      }

      setStatus("success");

      // انتظار بسيط لإظهار رسالة النجاح ثم التوجيه
      setTimeout(() => {
        router.push("/main");
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setStatus("error");
      // رسالة خطأ عامة وآمنة لا تكشف تفاصيل السيرفر
      setErrorMsg(
        "تعذر تفعيل الكود. تحقق من اتصالك بالإنترنت أو تواصل مع الدعم.",
      );
    }
  };

  const handleWhatsAppSupport = () => {
    // تضمين معرف الجهاز في رسالة الواتساب ليسهل على الدعم التحقق منه
    const message = `مرحباً فريق الدعم، أواجه مشكلة في التفعيل.}`;
    const url = `https://wa.me/966500000000?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="h-dvh flex flex-col bg-qsolar-bg px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* Header Section */}
      <header className="flex-1 flex flex-col justify-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-h1 text-qsolar-text font-bold tracking-tight">
            تفعيل التطبيق
          </h1>
          <p className="text-body text-qsolar-text-secondary leading-relaxed">
            أدخل كود التفعيل الخاص بك للوصول إلى أدوات QSolar الميدانية.
          </p>
        </div>

        {/* Input Field - Field First Principle */}
        <div className="space-y-3">
          <label htmlFor="activation-code" className="sr-only">
            كود التفعيل
          </label>

          <div className="relative group">
            <input
              id="activation-code"
              type="text"
              inputMode="text"
              value={code}
              onChange={handleChange}
              placeholder="QSOL-XXXX-XXXX"
              disabled={status === "loading" || status === "success"}
              className={`w-full h-14 rounded-xl bg-qsolar-surface border px-4
                         text-2xl font-mono tracking-widest text-center text-qsolar-text
                         placeholder:text-qsolar-muted placeholder:tracking-normal
                         focus:outline-none transition-all duration-200 ease-ios
                         touch-manipulation select-none pe-12
                         ${
                           status === "error"
                             ? "border-qsolar-red ring-2 ring-qsolar-red/20"
                             : status === "success"
                               ? "border-qsolar-green ring-2 ring-qsolar-green/20"
                               : "border-qsolar-border focus:border-qsolar-orange focus:ring-2 focus:ring-qsolar-orange/20"
                         }`}
            />

            {/* Dynamic Icon Area (Paste Button or Status Indicator) */}
            <div className="absolute inset-y-0 end-4 flex items-center pointer-events-none">
              {/* زر اللصق (تفاعلي لذا نخرج من pointer-events-none للأزرار الداخلية إذا لزم، لكن هنا الزر منفصل) */}
            </div>

            {/* Render Logic for Right Side Icon/Button */}
            <div className="absolute inset-y-0 end-2 flex items-center">
              {canPaste &&
              !code &&
              status !== "loading" &&
              status !== "success" ? (
                <button
                  type="button"
                  onClick={handlePaste}
                  className="pointer-events-auto w-10 h-10 flex items-center justify-center rounded-lg text-qsolar-orange hover:bg-qsolar-orange/10 active:scale-95 transition-all touch-manipulation"
                  aria-label="لصق الكود"
                >
                  <ClipboardText size={24} weight="bold" />
                </button>
              ) : status === "loading" ? (
                <div className="w-6 h-6 border-2 border-qsolar-orange/30 border-t-qsolar-orange rounded-full animate-spin" />
              ) : status === "error" ? (
                <WarningCircle
                  size={24}
                  weight="fill"
                  className="text-qsolar-red"
                />
              ) : status === "success" ? (
                <CheckCircle
                  size={24}
                  weight="fill"
                  className="text-qsolar-green"
                />
              ) : null}
            </div>
          </div>

          {/* Error Message */}
          {status === "error" && (
            <p className="text-caption text-qsolar-red ps-1 animate-in slide-in-from-top-1 fade-in">
              {errorMsg}
            </p>
          )}
        </div>
      </header>

      {/* Actions Section - Sticky Bottom */}
      <footer className="shrink-0 space-y-4 pb-4">
        {/* Primary Action */}
        <button
          onClick={handleActivate}
          disabled={
            !code || status === "loading" || status === "success" || !deviceId
          }
          className={`w-full h-14 rounded-xl font-bold text-lg flex items-center justify-center gap-2
                     transition-all duration-200 ease-ios active:scale-[0.98] touch-manipulation
                     ${
                       status === "success"
                         ? "bg-qsolar-green text-qsolar-bg cursor-default"
                         : "bg-qsolar-orange text-qsolar-bg hover:bg-qsolar-orange/90 disabled:opacity-40 disabled:pointer-events-none"
                     }`}
        >
          {status === "loading" ? (
            "جاري التحقق..."
          ) : status === "success" ? (
            "تم التفعيل بنجاح"
          ) : (
            <>
              دخول
              <ArrowRight size={20} weight="bold" />
            </>
          )}
        </button>

        {/* Secondary Action - WhatsApp Support */}
        <button
          onClick={handleWhatsAppSupport}
          className="w-full h-12 rounded-xl bg-qsolar-surface border border-qsolar-border
                     text-qsolar-text-secondary font-medium flex items-center justify-center gap-2
                     active:bg-white/5 active:scale-[0.98] transition-all duration-150 touch-manipulation"
        >
          <WhatsappLogo size={20} weight="fill" className="text-[#25D366]" />
          طلب كود تفعيل
        </button>

        {/* حقوق الملكية والشركة الأم */}
        <a
          href="https://qaddour-group.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-center gap-2 hover:opacity-80 transition-opacity cursor-pointer mt-2"
        >
          <div className="relative w-6 h-6 shrink-0">
            <Image
              src="/qaddourgrouplogo.png"
              alt="Qaddour Group Logo"
              fill
              className="object-contain"
            />
          </div>
          <span className="text-xs font-medium text-white tracking-wide">
            A Qaddour Group Enterprises Product
          </span>
        </a>
      </footer>
    </div>
  );
}
