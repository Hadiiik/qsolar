// hooks/useKeyboardOpen.ts
"use client";

import { useEffect, useState } from "react";

export function useKeyboardOpen(): boolean {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const vv = window.visualViewport;
    // خزّن الارتفاع الأصلي مرة واحدة (أكبر قيمة نراها = بدون كيبورد)
    let baselineHeight = window.innerHeight;
    if (vv) baselineHeight = Math.max(baselineHeight, vv.height);

    let closeTimer: ReturnType<typeof setTimeout> | null = null;

    const clearCloseTimer = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    };

    const isEditable = (el: Element | null): boolean => {
      if (!el) return false;
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
      if ((el as HTMLElement).isContentEditable) return true;
      return false;
    };

    const close = () => {
      clearCloseTimer();
      setIsOpen(false);
    };

    const open = () => {
      clearCloseTimer();
      setIsOpen(true);
    };

    // Android: تقلّص visualViewport
    const onResize = () => {
      if (!vv) return;
      const heightDiff = baselineHeight - vv.height;
      if (heightDiff > 150) {
        open();
      } else if (heightDiff < 60) {
        // عاد الارتفاع → الكيبورد أُغلق
        close();
      }
    };

    // iOS + Android: focus على عنصر إدخال
    const onFocusIn = (e: FocusEvent) => {
      if (isEditable(e.target as Element)) open();
    };

    const onFocusOut = () => {
      // انتظر قليلاً ثم تحقق: إذا لم يعد هناك عنصر قابل للتحرير → أغلق
      clearCloseTimer();
      closeTimer = setTimeout(() => {
        if (!isEditable(document.activeElement)) {
          setIsOpen(false);
        }
      }, 120);
    };

    // احتياطي: عند فقدان تركيز النافذة كاملة (إغلاق الكيبورد يدوياً)
    const onWindowBlur = () => {
      // لا تغلق فوراً — قد يكون blur بسبب تبديل تطبيق
      clearCloseTimer();
      closeTimer = setTimeout(() => {
        if (!isEditable(document.activeElement)) {
          setIsOpen(false);
        }
      }, 200);
    };

    // احتياطي إضافي: أي لمسة/نقرة على الصفحة وأنت خارج حقل إدخال
    const onPointerDown = (e: PointerEvent) => {
      if (isEditable(document.activeElement)) return;
      const target = e.target as Element | null;
      if (isEditable(target)) return;
      close();
    };

    vv?.addEventListener("resize", onResize);
    vv?.addEventListener("scroll", onResize);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("pointerdown", onPointerDown, true);

    return () => {
      clearCloseTimer();
      vv?.removeEventListener("resize", onResize);
      vv?.removeEventListener("scroll", onResize);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("blur", onWindowBlur);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, []);

  return isOpen;
}