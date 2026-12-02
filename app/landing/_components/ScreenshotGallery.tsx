"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { SCREENSHOTS } from "./constants";

export default function ScreenshotGallery() {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const onScroll = () => {
    if (!ref.current) return;
    const { scrollLeft, clientWidth } = ref.current;
    const step = clientWidth * 0.72 + 12;
    const idx = Math.round(Math.abs(scrollLeft) / step);
    setActive(Math.min(idx, SCREENSHOTS.length - 1));
  };

  return (
    <section aria-labelledby="gallery-title" className="space-y-4">
      <h2
        id="gallery-title"
        className="text-h2 font-semibold text-qsolar-text px-6"
      >
        لقطات من التطبيق
      </h2>

      <div
        ref={ref}
        data-scroll-area
        onScroll={onScroll}
        className="flex gap-3 overflow-x-auto overscroll-x-contain snap-x snap-mandatory px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SCREENSHOTS.map((s, i) => (
          <div
            key={s.src}
            className="snap-center shrink-0 w-[72vw] max-w-[280px] aspect-[9/16] rounded-xl overflow-hidden border border-qsolar-border bg-qsolar-surface"
          >
            <Image
              src={s.src}
              alt={s.alt}
              width={280}
              height={498}
              priority={i === 0}
              loading={i === 0 ? "eager" : "lazy"}
              className="w-full h-full object-cover"
              sizes="(max-width: 768px) 72vw, 280px"
            />
          </div>
        ))}
      </div>

      <div
        className="flex justify-center gap-2"
        role="tablist"
        aria-label="مؤشر الصور"
      >
        {SCREENSHOTS.map((_, i) => (
          <span
            key={i}
            role="tab"
            aria-selected={i === active}
            className={`h-1.5 rounded-full transition-all duration-200 ease-ios ${
              i === active ? "w-6 bg-qsolar-orange" : "w-1.5 bg-qsolar-muted/40"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
