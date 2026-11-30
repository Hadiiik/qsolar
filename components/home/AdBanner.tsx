"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Megaphone, ArrowLeft } from "@phosphor-icons/react";
import { ADS } from "@/lib/home/ads";

const AUTOPLAY_MS = 4000;
const PAUSE_ON_TOUCH_MS = 3000;
const SCROLL_SETTLE_MS = 180;

export function AdBanner() {
  const router = useRouter();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const pauseUntilRef = useRef(0);
  const jumpingRef = useRef(false);
  const scrollingRef = useRef(false);
  const scrollEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // نضاعف القائمة: [clone last, ...original, clone first]
  const slides = [ADS[ADS.length - 1], ...ADS, ADS[0]];
  const total = slides.length;

  /** يقيس البطاقة المركزية بدقة عبر getBoundingClientRect */
  const getCenteredIndex = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const r = c.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      const dist = Math.abs(center - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }, []);

  /** يمرّر إلى بطاقة بفهرس (داخل slides) */
  const scrollToIndex = useCallback((index: number, smooth = true) => {
    const el = scrollerRef.current;
    if (!el) return;
    const child = el.children[index] as HTMLElement | undefined;
    if (!child) return;
    const elRect = el.getBoundingClientRect();
    const childRect = child.getBoundingClientRect();
    const offset =
      childRect.left -
      elRect.left +
      el.scrollLeft -
      (el.clientWidth - childRect.width) / 2;
    el.scrollTo({
      left: offset,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  /** يقفز من clone إلى الأصل بصمت (للدوران اللانهائي) */
  const silentJumpIfNeeded = useCallback(
    (index: number) => {
      if (jumpingRef.current) return;
      if (index === 0) {
        jumpingRef.current = true;
        scrollToIndex(ADS.length, false);
        requestAnimationFrame(() => {
          jumpingRef.current = false;
        });
      } else if (index === total - 1) {
        jumpingRef.current = true;
        scrollToIndex(1, false);
        requestAnimationFrame(() => {
          jumpingRef.current = false;
        });
      }
    },
    [scrollToIndex, total],
  );

  /** عند تمرير المستخدم: تحديث النقطة + قفز صامت */
  const handleScroll = useCallback(() => {
    scrollingRef.current = true;
    const idx = getCenteredIndex();
    if (!jumpingRef.current) {
      const realIndex =
        idx === 0 ? ADS.length - 1 : idx === total - 1 ? 0 : idx - 1;
      setActive(realIndex);
    }

    if (scrollEndTimerRef.current) clearTimeout(scrollEndTimerRef.current);
    scrollEndTimerRef.current = setTimeout(() => {
      try {
        silentJumpIfNeeded(getCenteredIndex());
      } finally {
        scrollingRef.current = false;
        scrollEndTimerRef.current = null;
      }
    }, SCROLL_SETTLE_MS);
  }, [getCenteredIndex, silentJumpIfNeeded, total]);

  /** التقليب التلقائي */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;

    const id = setInterval(() => {
      if (Date.now() < pauseUntilRef.current || scrollingRef.current) return;
      const el = scrollerRef.current;
      if (!el) return;
      const idx = getCenteredIndex();
      scrollToIndex(idx + 1, true);
    }, AUTOPLAY_MS);

    return () => clearInterval(id);
  }, [getCenteredIndex, scrollToIndex]);

  /** scrollend كبديل أكثر موثوقية (عند توفره) */
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    if (!("onscrollend" in window)) return;

    const onScrollEnd = () => {
      try {
        silentJumpIfNeeded(getCenteredIndex());
      } finally {
        scrollingRef.current = false;
      }
    };
    el.addEventListener("scrollend", onScrollEnd, { passive: true });
    return () => el.removeEventListener("scrollend", onScrollEnd);
  }, [getCenteredIndex, silentJumpIfNeeded]);

  useEffect(() => {
    return () => {
      if (scrollEndTimerRef.current) clearTimeout(scrollEndTimerRef.current);
    };
  }, []);

  /** محاذاة أولية على البطاقة الأصلية الأولى بعد جاهزية الأبعاد */
  useEffect(() => {
    const id = setTimeout(() => scrollToIndex(1, false), 50);
    return () => clearTimeout(id);
  }, [scrollToIndex]);

  /** إيقاف مؤقت عند لمس/تمرير المستخدم */
  function pauseAutoplay() {
    pauseUntilRef.current = Date.now() + PAUSE_ON_TOUCH_MS;
  }

  return (
    <section className="space-y-2">
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        onPointerDown={pauseAutoplay}
        onTouchStart={pauseAutoplay}
        data-scroll-area
        className="relative flex gap-3 overflow-x-auto overscroll-x-contain
                   snap-x snap-mandatory scrollbar-none
                   -mx-6 px-6"
      >
        {slides.map((ad, i) => (
          <button
            key={`${ad.id}-${i}`}
            type="button"
            onClick={() => {
              if (ad.cta === "book") {
                router.push("/main/account/ads");
              } else if (ad.href) {
                window.open(ad.href, "_blank", "noopener");
              }
            }}
            style={{ scrollSnapAlign: "center" }}
            className="shrink-0 w-[85%] relative
                       aspect-[16/9] rounded-lg overflow-hidden
                       border border-qsolar-border bg-qsolar-surface
                       active:scale-[0.98] transition-transform duration-150
                       focus-visible:ring-2 focus-visible:ring-qsolar-orange
                       focus-visible:ring-offset-2 focus-visible:ring-offset-qsolar-bg
                       touch-manipulation"
          >
            <Image
              src={ad.image}
              alt={ad.title}
              fill
              sizes="(max-width: 768px) 85vw, 400px"
              className="object-cover"
              priority={i === 1}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

            <div className="absolute bottom-0 inset-x-0 p-3 flex items-center justify-between gap-2">
              <p className="text-body-sm text-white font-medium line-clamp-1 text-start">
                {ad.title}
              </p>
              {ad.cta === "book" ? (
                <Megaphone
                  size={16}
                  weight="fill"
                  className="text-qsolar-orange shrink-0"
                />
              ) : (
                <ArrowLeft
                  size={16}
                  weight="bold"
                  className="text-white shrink-0"
                />
              )}
            </div>
          </button>
        ))}
      </div>

      {/* نقاط التنقل */}
      <div className="flex justify-center gap-1.5">
        {ADS.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all duration-200 ${
              i === active ? "w-4 bg-qsolar-orange" : "w-1.5 bg-qsolar-muted/40"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
