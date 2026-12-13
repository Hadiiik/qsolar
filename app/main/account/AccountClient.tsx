"use client";

import { useState } from "react";
import {
  ShareNetwork,
  Star,
  ChatCircleDots,
  EnvelopeSimple,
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
import {
  clearVerificationHistory,
  clearDesignHistory,
  clearChargeHistory,
  clearCableHistory,
} from "@/lib/db";

const APP_VERSION = "2.2";
const APP_URL =
  typeof window !== "undefined" ? window.location.origin + "/landing" : "";

interface AccountClientProps {
  userName: string; // اسم صاحب الحساب
  activationCode: string; // كود التفعيل الحالي
  onActivate?: (newCode: string) => void; // دالة لتحديث الكود في الأب (عبر API مثلاً)
}

export function AccountClient({
  userName,
  activationCode,
  onActivate,
}: AccountClientProps) {
  const [toast, setToast] = useState("");
  const [activateOpen, setActivateOpen] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  }

  async function handleCopyCode() {
    const textToCopy = activationCode || "QSOL-XXXX-XXXX";
    let ok = await copyToClipboard(textToCopy);

    // بديل للمتصفحات أو البيئات التي لا تسمح بوصول Clipboard API
    if (!ok) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = textToCopy;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    showToast(ok ? "تم نسخ الكود" : "تعذر النسخ");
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
      "https://wa.me/352681523130?text=" + encodeURIComponent(message),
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
    // TODO: مسح البيانات من السيرفر إذا لزم الأمر
    window.localStorage.clear(); // مثال فقط
    showToast("تم مسح كل البيانات المحلية");
    window.location.reload();
  }

  return (
    <div className="h-dvh flex flex-col bg-qsolar-bg">
      <div
        data-scroll-area
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain
                   px-4 pt-[calc(env(safe-area-inset-top)+16px)]
                   pb-[calc(env(safe-area-inset-bottom)+5rem)]"
      >
        <div className="space-y-6 max-w-2xl mx-auto">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-qsolar-text">الحساب</h1>
            <button
              type="button"
              onClick={async () => {
                window.localStorage.removeItem(
                  "qsolar:offline-warmer:last-run",
                );

                try {
                  if ("caches" in window) {
                    const cacheNames = await window.caches.keys();
                    await Promise.all(
                      cacheNames.map((cacheName) =>
                        window.caches.delete(cacheName),
                      ),
                    );
                  }
                } finally {
                  window.location.href = "/main";
                }
              }}
              className="shrink-0 rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-700 active:bg-green-800"
            >
              تحديث التطبيق
            </button>
          </div>

          {/* تمرير الاسم والبيانات من الـ Props */}
          <IdentityCard name={userName} status="active" expiresAt="2027" />

          <ActivationCard
            code={activationCode || "QSOL-XXXX-XXXX"}
            onCopy={handleCopyCode}
            onActivate={() => setActivateOpen(true)}
          />

          <SectionCard title="التطبيق">
            <SettingRow
              icon={ShareNetwork}
              label="مشاركة التطبيق"
              onClick={handleShare}
            />
            {/* <SettingRow
              icon={Star}
              label="تقييم التطبيق"
              onClick={() => {
                window.open(APP_URL, "_blank", "noopener");
              }}
            /> */}
            <SettingRow
              icon={ChatCircleDots}
              label="الدعم الفني"
              onClick={handleSupport}
            />
            <SettingRow
              icon={EnvelopeSimple}
              label="تواصل مع المطور"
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

      {/* تمرير الكود الحالي للمودال */}
      <ActivationSheet
        open={activateOpen}
        onClose={() => setActivateOpen(false)}
        currentCode={activationCode}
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
