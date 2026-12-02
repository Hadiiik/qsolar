"use client";

import { useEffect, useState } from "react";
import {
  DownloadSimple,
  CheckCircle,
  ShareNetwork,
} from "@phosphor-icons/react";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function InstallButton() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [mode, setMode] = useState<"unknown" | "ios" | "other">("unknown");
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const ua = window.navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) && !("MSStream" in window);
    setMode(ios ? "ios" : "other");

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setInstalled(standalone);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    const onInstalled = () => setInstalled(true);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleClick = async () => {
    if (installed) return;
    if (mode === "ios") {
      setShowHint(true);
      return;
    }
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice?.outcome === "accepted") setInstalled(true);
      setDeferred(null);
      return;
    }
    setShowHint(true); // متصفح لا يدعم البرومت
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={installed}
        className="w-full h-14 rounded-md bg-qsolar-orange text-qsolar-bg font-semibold text-body flex items-center justify-center gap-2 transition-[transform,background-color] duration-150 ease-ios active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg disabled:opacity-40 disabled:pointer-events-none touch-manipulation select-none"
        aria-label={installed ? "التطبيق مثبّت" : "تثبيت التطبيق"}
      >
        {installed ? (
          <CheckCircle size={20} weight="fill" />
        ) : (
          <DownloadSimple size={20} weight="bold" />
        )}
        <span>{installed ? "التطبيق مثبّت" : "تثبيت التطبيق"}</span>
      </button>

      {showHint && !installed && mode === "ios" && (
        <div className="mt-3 rounded-md border border-qsolar-border p-4 space-y-2 text-body-sm text-qsolar-text-secondary leading-relaxed">
          <p className="font-semibold text-qsolar-text flex items-center gap-2">
            <ShareNetwork
              size={16}
              weight="bold"
              className="text-qsolar-orange"
            />
            خطوات التثبيت على iPhone
          </p>
          <ol className="list-decimal list-inside space-y-1.5 ps-1">
            <li>
              افتح الصفحة في متصفح <bdi>Safari</bdi>.
            </li>
            <li>
              اضغط زر المشاركة{" "}
              <ShareNetwork
                size={14}
                weight="bold"
                className="inline-block align-text-top"
              />{" "}
              في الأسفل.
            </li>
            <li>اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».</li>
          </ol>
        </div>
      )}

      {showHint && !installed && mode === "other" && !deferred && (
        <p className="mt-3 text-caption text-qsolar-text-secondary text-center leading-relaxed">
          لتثبيت التطبيق، افتح هذه الصفحة في <bdi>Chrome</bdi> أو{" "}
          <bdi>Safari</bdi> ثم اتبع تعليمات التثبيت.
        </p>
      )}
    </div>
  );
}
