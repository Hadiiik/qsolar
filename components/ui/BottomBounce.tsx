"use client";

import { useEffect, useRef, ReactNode } from "react";

interface BottomBounceProps {
  children: ReactNode;
  maxBounce?: number; // أقصى مسافة للارتداد
}

export default function BottomBounce({
  children,
  maxBounce = 120,
}: BottomBounceProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let startY = 0;
    let isPulling = false;
    let isAtBottom = false;
    let rafId: number;

    const el = containerRef.current;
    if (!el) return;

    // دالة تحديث التحويل (Transform) مباشرة على DOM لضمان أعلى أداء
    const updateTransform = (offsetY: number, smooth: boolean) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (el) {
          el.style.transition = smooth
            ? "transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)"
            : "none";
          el.style.transform = `translateY(-${offsetY}px)`;
        }
      });
    };

    const handleTouchStart = (e: TouchEvent) => {
      // التأكد من أن الصفحة قابلة للتمرير (أطول من الشاشة)
      const isScrollable =
        document.documentElement.scrollHeight > window.innerHeight;
      if (!isScrollable) return;

      // التأكد من أن المستخدم وصل إلى نهاية الصفحة تماماً
      isAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      if (isAtBottom) {
        startY = e.touches[0].clientY;
        isPulling = true;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isPulling || !isAtBottom) return;

      const currentY = e.touches[0].clientY;
      const diff = startY - currentY; // المسافة المسحوبة لأعلى

      if (diff > 0) {
        // منع المتصفح من عمل سلوكه الافتراضي (السحب الأبيض)
        if (e.cancelable) e.preventDefault();

        // معادلة رياضية لمحاكاة مطاطية iOS (تقترب من الحد الأقصى ولا تتجاوزه)
        // كلما زاد السحب، قلّت استجابة الشد
        const dampened = maxBounce * (1 - Math.exp(-diff / 150));

        updateTransform(dampened, false);
      } else if (diff < 0 && isPulling) {
        // إذا سحب المستخدم لأسفل مرة أخرى، نلغي الارتداد فوراً
        updateTransform(0, true);
        isPulling = false;
      }
    };

    const handleTouchEnd = () => {
      if (isPulling) {
        isPulling = false;
        // إعادة المحتوى لمكانه بمرونة
        updateTransform(0, true);
      }
    };

    // إضافة الأحداث
    document.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      cancelAnimationFrame(rafId);
    };
  }, [maxBounce]);

  return (
    <div ref={containerRef} className="w-full h-full will-change-transform">
      {children}
    </div>
  );
}
