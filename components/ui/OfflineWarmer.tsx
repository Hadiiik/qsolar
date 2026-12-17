// components/offline-warmer.tsx
"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { WifiHigh } from "@phosphor-icons/react";

// المسارات الثابتة التي نريد تخزينها للعمل أوفلاين
const STATIC_PATHS = [
  "/main",
  "/main/verify",
  "/main/verify/trina",
  "/main/verify/aiko",
  "/main/verify/longi",
  "/main/verify/jinko",
  "/main/calculator",
  "/main/calculator/designer",
  "/main/calculator/cable-sizer",
  "/main/calculator/battery-charger",
  "/main/guide",
  "/main/account",
  "/main/history",
];

export function OfflineWarmer() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // لا تعمل إذا لم يكن هناك اتصال أو متصفح لا يدعم Service Worker
    if (!navigator.onLine || !("serviceWorker" in navigator)) return;

    let cancelled = false;

    (async () => {
      const storageKey = "qsolar:offline-warmer:updated";

      // التحديث مرة واحدة فقط عند عدم وجود العلم في التخزين المحلي
      if (localStorage.getItem(storageKey) !== null) return;

      setVisible(true);
      setProgress(0);

      const total = STATIC_PATHS.length;
      let completed = 0;

      for (const path of STATIC_PATHS) {
        if (cancelled || !navigator.onLine) break;

        try {
          // تحديث الصفحة وتخزين أحدث نسخة في الـ Cache عبر Service Worker
          await fetch(path, {
            method: "GET",
            cache: "reload",
            headers: {
              "Cache-Control": "no-cache",
              "x-offline-warm": "true",
            },
          });
        } catch (err) {
          console.warn(`Failed to update: ${path}`, err);
        }

        completed++;
        if (!cancelled) {
          setProgress(Math.round((completed / total) * 100));
        }
      }

      if (!cancelled && navigator.onLine) {
        // وضع العلم بعد اكتمال التحديث لمنع التكرار
        localStorage.setItem(storageKey, "true");

        setProgress(100);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setVisible(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed bottom-24 inset-x-0 z-[45] flex justify-center pointer-events-none px-4"
        >
          <div className="bg-qsolar-surface/90 backdrop-blur-md border border-qsolar-border-strong rounded-full px-4 py-2 shadow-lg flex items-center gap-3 max-w-xs w-full">
            {/* أيقونة بسيطة تدور ببطء */}
            <div className="relative w-4 h-4 shrink-0">
              <WifiHigh
                size={16}
                weight="fill"
                className="text-qsolar-orange animate-pulse"
              />
            </div>

            {/* نص وحالة التقدم */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <span className="text-[10px] font-medium text-qsolar-text-secondary leading-none">
                تهيئة التطبيق
              </span>
              <div className="w-full h-0.5 bg-qsolar-bg rounded-full mt-1 overflow-hidden">
                <motion.div
                  className="h-full bg-qsolar-orange"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
