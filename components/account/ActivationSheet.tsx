"use client";

import { useState, useEffect } from "react";
import { Copy, Check } from "@phosphor-icons/react";

interface Props {
  open: boolean;
  onClose: () => void;
  currentCode: string; // استقبال الكود الحالي من الأب
}

export function ActivationSheet({ open, onClose, currentCode }: Props) {
  const [copied, setCopied] = useState(false);

  // إعادة تعيين حالة النسخ عند إغلاق المودال
  useEffect(() => {
    if (!open) {
      setCopied(false);
    }
  }, [open]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);

      // إعادة الأيقونة لشكلها الأصلي بعد ثانيتين
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error("فشل النسخ", err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs mx-4 rounded-2xl bg-qsolar-surface-2
                   border border-qsolar-border-strong p-6 space-y-4 shadow-2xl"
      >
        <div className="text-center space-y-1">
          <h3 className="text-h3 text-qsolar-text">كود التفعيل الحالي</h3>
          <p className="text-body-sm text-qsolar-text-secondary">
            استخدم هذا الكود لتفعيل التطبيق على جهاز آخر
          </p>
        </div>

        {/* حقل عرض الكود مع زر النسخ */}
        <div
          className="relative group flex items-center justify-between bg-qsolar-bg 
                     border border-qsolar-border rounded-xl px-4 py-3 cursor-pointer
                     active:scale-[0.98] transition-transform duration-150"
          onClick={handleCopy}
        >
          <code className="font-mono text-lg text-qsolar-orange font-bold tracking-wider dir-ltr">
            {currentCode || "لا يوجد كود مفعل"}
          </code>

          <button
            type="button"
            aria-label={copied ? "تم النسخ" : "نسخ الكود"}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            {copied ? (
              <Check size={24} weight="bold" className="text-green-500" />
            ) : (
              <Copy
                size={24}
                weight="bold"
                className="text-qsolar-muted group-hover:text-qsolar-orange transition-colors"
              />
            )}
          </button>
        </div>

        {copied && (
          <p className="text-center text-xs text-green-500 animate-in fade-in slide-in-from-bottom-1">
            تم نسخ الكود بنجاح
          </p>
        )}
      </div>
    </div>
  );
}
