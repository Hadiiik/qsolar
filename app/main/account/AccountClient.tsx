"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShareNetwork,
  Star,
  ChatCircleDots,
  Translate,
  Info,
  DownloadSimple,
  UploadSimple,
  Trash,
  Warning,
} from "@phosphor-icons/react";
import { IdentityCard } from "@/components/account/IdentityCard";
import { AboutCard } from "@/components/account/AboutCard";
import { ActivationSheet } from "@/components/account/ActivationSheet";
import { ConfirmSheet } from "@/components/account/ConfirmSheet";
import { SectionCard } from "@/components/account/SectionCard";
import { SettingRow } from "@/components/account/SettingRow";
import { HistorySummary } from "@/components/home/HistorySummary";
import { copyToClipboard, getDeviceInfo } from "@/lib/account/device";
import { ActivationCard } from "@/components/account/ActivationCard";
import Toast from "@/components/account/Toast";
import { clearVerificationHistory, clearDesignHistory, clearChargeHistory, clearCableHistory } from "@/lib/db";


const ACTIVATION_KEY = "qsolar.activation.code";
const APP_VERSION = "2.2";
const APP_URL = typeof window !== "undefined" ? window.location.origin : "";

export function AccountClient() {
  const router = useRouter();
  const [code, setCode] = useState<string>("");
  const [toast, setToast] = useState("");
  const [activateOpen, setActivateOpen] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(ACTIVATION_KEY);
    if (saved) setCode(saved);
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  }

  async function handleCopyCode() {
    const ok = await copyToClipboard(code);
    showToast(ok ? "تم نسخ الكود" : "تعذر النسخ");
  }

  function handleActivate(newCode: string) {
    window.localStorage.setItem(ACTIVATION_KEY, newCode);
    setCode(newCode);
    showToast("تم التفعيل");
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "QSolar",
          text: "مساعد ميداني لمهندسي الطاقة الشمسية",
          url: APP_URL,
        });
      } catch {
        // المستخدم ألغى
      }
    } else {
      const ok = await copyToClipboard(APP_URL);
      showToast(ok ? "تم نسخ رابط التطبيق" : "تعذر النسخ");
    }
  }

  async function handleSupport() {
    const device = getDeviceInfo();
    const message = `مرحباً، أحتاج دعماً في QSolar.\n\n${device}`;
    const ok = await copyToClipboard(message);
    showToast(ok ? "تم نسخ معلومات الدعم" : "تعذر النسخ");
    window.open(
      "https://wa.me/966000000000?text=" + encodeURIComponent(message),
      "_blank",
      "noopener",
    );
  }

  function handleExport() {
    const data = {
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      // TODO: جمع البيانات من IndexedDB
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qsolar-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير البيانات");
  }

  function handleImport() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        JSON.parse(text); // تحقق
        // TODO: استيراد إلى IndexedDB
        showToast("تم استيراد البيانات");
      } catch {
        showToast("ملف غير صالح");
      }
    };
    input.click();
  }

  async function handleClearHistory() {
    // TODO: clearHistory() من lib/db
    await Promise.all([
          clearVerificationHistory(),
          clearDesignHistory(),
          clearChargeHistory(),
          clearCableHistory(),
        ]);
    showToast("تم مسح السجل");
    window.location.reload();
    
    
  }

  function handleClearAll() {
    // TODO: clearAll() من lib/db
    window.localStorage.removeItem(ACTIVATION_KEY);
    setCode("");
    showToast("تم مسح كل البيانات");
  }

  return (
    <div className="h-dvh flex flex-col bg-qsolar-bg">
      <button
        type="button"
        onClick={() => router.push("/main")}
        aria-label="رجوع"
        className="absolute top-[calc(env(safe-area-inset-top)+16px)] start-4 z-40
                   w-11 h-11 flex items-center justify-center rounded-full
                   bg-qsolar-surface-2/90 backdrop-blur-sm border border-qsolar-border
                   active:scale-95 transition-transform duration-150
                   focus-visible:ring-2 focus-visible:ring-qsolar-orange
                   focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                   touch-manipulation"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path
            d="M12 4L6 10L12 16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-qsolar-text"
          />
        </svg>
      </button>

      <div
        data-scroll-area
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain
                   px-4 pt-[calc(env(safe-area-inset-top)+64px)]
                   pb-[calc(env(safe-area-inset-bottom)+5rem)]"
      >
        <div className="space-y-6 max-w-2xl mx-auto">
          <h1 className="text-h1 text-qsolar-text">الحساب</h1>

          <IdentityCard name="مهندس ميداني" status="active" expiresAt="2027" />

          <ActivationCard
            code={code || "QSOL-XXXX-XXXX"}
            onCopy={handleCopyCode}
            onActivate={() => setActivateOpen(true)}
          />

          <SectionCard title="التطبيق">
            <SettingRow
              icon={ShareNetwork}
              label="مشاركة التطبيق"
              onClick={handleShare}
            />
            <SettingRow
              icon={Star}
              label="تقييم التطبيق"
              onClick={() => {
                window.open(APP_URL, "_blank", "noopener");
              }}
            />
            <SettingRow
              icon={ChatCircleDots}
              label="الدعم الفني"
              onClick={handleSupport}
            />
            <SettingRow
              icon={Translate}
              label="اللغة"
              value="عربي"
              onClick={() => showToast("الإنجليزية قريباً")}
            />
            <SettingRow icon={Info} label="الإصدار" value={`v${APP_VERSION}`} />
          </SectionCard>
          <HistorySummary />
          <SectionCard title="البيانات">
            <SettingRow
              icon={DownloadSimple}
              label="تصدير البيانات"
              onClick={handleExport}
            />
            <SettingRow
              icon={UploadSimple}
              label="استيراد البيانات"
              onClick={handleImport}
            />
            <SettingRow
              icon={Trash}
              label="مسح السجل"
              destructive
              onClick={() => setConfirmClearHistory(true)}
            />
            <SettingRow
              icon={Warning}
              label="مسح كل البيانات"
              destructive
              onClick={() => setConfirmClearAll(true)}
            />
          </SectionCard>

          <AboutCard />
        </div>
      </div>

      <ActivationSheet
        open={activateOpen}
        onClose={() => setActivateOpen(false)}
        onSubmit={handleActivate}
      />

      <ConfirmSheet
        open={confirmClearHistory}
        title="مسح السجل"
        message="سيتم حذف كل عمليات الحساب السابقة. لا يمكن التراجع."
        confirmLabel="مسح"
        destructive
        onConfirm={handleClearHistory}
        onClose={() => setConfirmClearHistory(false)}
      />

      <ConfirmSheet
        open={confirmClearAll}
        title="مسح كل البيانات"
        message="سيتم حذف السجل وكود التفعيل والإعدادات. لا يمكن التراجع."
        confirmLabel="مسح الكل"
        destructive
        onConfirm={handleClearAll}
        onClose={() => setConfirmClearAll(false)}
      />

      <Toast message={toast} open={!!toast} onClose={() => setToast("")} />
    </div>
  );
}
