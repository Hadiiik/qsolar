"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserCircle,
  ClockCounterClockwise,
  SignOut,
} from "@phosphor-icons/react";
import { ConfirmSheet } from "@/components/account/ConfirmSheet"; // تأكد من مسار المكون الصحيح

interface Props {
  name: string;
  status: "trial" | "active" | "expired";
  expiresAt?: string;
  lastOperation?: string;
}

const STATUS_LABEL: Record<Props["status"], string> = {
  trial: "تجريبي",
  active: "مفعّل",
  expired: "منتهي",
};

const STATUS_COLOR: Record<Props["status"], string> = {
  trial: "text-qsolar-yellow bg-qsolar-yellow/10 border-qsolar-yellow/20",
  active: "text-qsolar-green bg-qsolar-green/10 border-qsolar-green/20",
  expired: "text-qsolar-red bg-qsolar-red/10 border-qsolar-red/20",
};

export function IdentityCard({ name, status, lastOperation }: Props) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogoutRequest = () => {
    setShowLogoutConfirm(true);
  };

  const performLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/v1/log-out", { method: "POST" });
      router.push("/log-in");
      router.refresh();
    } catch (error) {
      console.error("Logout failed", error);
      setIsLoggingOut(false);
      // يمكن إضافة Toast هنا في حال الفشل إذا أردت
    }
  };

  return (
    <>
      <div className="rounded-xl bg-qsolar-surface border border-qsolar-border p-5 space-y-4">
        {/* الصف العلوي: الصورة + البيانات + زر الخروج */}
        <div className="flex items-center gap-3">
          {/* 1. صورة البروفايل */}
          <div
            className="w-14 h-14 rounded-full bg-qsolar-bg border border-qsolar-border
                          flex items-center justify-center shrink-0 shadow-sm"
          >
            <UserCircle
              size={32}
              weight="duotone"
              className="text-qsolar-orange"
            />
          </div>

          {/* 2. بيانات المستخدم */}
          <div className="flex-1 min-w-0 space-y-1">
            <p className="text-h3 text-qsolar-text font-bold truncate leading-tight">
              {name}
            </p>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLOR[status]}`}
            >
              {STATUS_LABEL[status]}
            </span>
          </div>

          {/* 3. زر تسجيل الخروج */}
          <button
            type="button"
            onClick={handleLogoutRequest}
            disabled={isLoggingOut}
            aria-label="تسجيل الخروج"
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0
                       bg-white/5 border border-qsolar-border
                       text-qsolar-muted hover:text-qsolar-red hover:border-qsolar-red/30 hover:bg-qsolar-red/5
                       active:scale-95 transition-all duration-200 touch-manipulation
                       disabled:opacity-50 disabled:pointer-events-none"
          >
            <SignOut size={20} weight="bold" />
          </button>
        </div>

        {/* الجزء السفلي: آخر عملية */}
        {lastOperation && (
          <button
            type="button"
            onClick={() => router.push("/main/history")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
                       bg-qsolar-bg border border-qsolar-border/50
                       active:bg-white/5 transition-colors duration-150
                       touch-manipulation group"
          >
            <ClockCounterClockwise
              size={18}
              weight="bold"
              className="text-qsolar-muted group-active:text-qsolar-orange transition-colors"
            />
            <span className="text-body-sm text-qsolar-text-secondary flex-1 text-start truncate">
              {lastOperation}
            </span>
          </button>
        )}
      </div>

      {/* نافذة تأكيد تسجيل الخروج */}
      <ConfirmSheet
        open={showLogoutConfirm}
        title="تسجيل الخروج"
        message="هل أنت متأكد من رغبتك في تسجيل الخروج؟ ستحتاج إلى كود التفعيل للدخول مرة أخرى."
        confirmLabel="خروج"
        destructive
        onConfirm={performLogout}
        onClose={() => setShowLogoutConfirm(false)}
      />
    </>
  );
}
