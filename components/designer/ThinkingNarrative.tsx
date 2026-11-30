"use client";
import { useEffect, useRef, useState } from "react";
import { Sparkle } from "@phosphor-icons/react";

type Lang = "ar" | "en";

export function ThinkingNarrative({
  paragraphs,
  lang,
}: {
  paragraphs: string[];
  lang: Lang;
}) {
  const fullText = paragraphs.join("\n\n");
  const [started, setStarted] = useState(false);
  const [visibleChars, setVisibleChars] = useState(0);
  const [phase, setPhase] = useState<"thinking" | "writing" | "done">(
    "thinking",
  );
  const stopped = useRef(false);

  useEffect(() => {
    if (!started) return;

    setVisibleChars(0);
    setPhase("thinking");
    stopped.current = false;

    let writeTimer: number | undefined;
    let thinkTimer: number | undefined;
    let i = 0;
    let nextSpeed = 30;

    const writeTick = () => {
      if (stopped.current) return;
      i += 1;
      setVisibleChars(i);
      if (i >= fullText.length) {
        setPhase("done");
        return;
      }
      // معدل متغير: كل 5–10 أحرف نغيّر السرعة عشوائيًا
      if (i % (5 + Math.floor(Math.random() * 6)) === 0) {
        nextSpeed = 25 + Math.random() * 30; // 25–55ms
      }
      writeTimer = window.setTimeout(writeTick, nextSpeed);
    };

    // فترة تفكير عشوائية 2–3 ثوان
    const thinkMs = 2000 + Math.random() * 1000;
    thinkTimer = window.setTimeout(() => {
      if (stopped.current) return;
      setPhase("writing");
      writeTick();
    }, thinkMs);

    return () => {
      stopped.current = true;
      if (thinkTimer) window.clearTimeout(thinkTimer);
      if (writeTimer) window.clearTimeout(writeTimer);
    };
  }, [started, fullText]);

  const visible = fullText.slice(0, visibleChars).split("\n\n");

  return (
    <div>
      <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-qsolar-text-secondary uppercase tracking-wider mb-3">
        <Sparkle size={11} weight="fill" className="text-qsolar-orange" />
        {lang === "ar" ? "شرح النتائج" : "Results Explained"}
      </h3>

      {/* زر التشغيل — يظهر فقط قبل البدء */}
      {!started && (
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="w-full h-12 rounded-md bg-qsolar-orange/10 border border-qsolar-orange/30 text-qsolar-orange text-[13px] font-semibold inline-flex items-center justify-center gap-2 touch-manipulation active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qsolar-orange"
        >
          <Sparkle size={14} weight="fill" />
          {lang === "ar" ? "اشرح النتائج" : "Explain results"}
        </button>
      )}

      {/* المحتوى — يظهر بعد الضغط */}
      {started && (
        <div aria-live="polite" className="space-y-3">
          {phase === "thinking" && (
            <div className="flex items-center gap-2 text-[12px] text-qsolar-muted">
              <span className="inline-flex gap-1" aria-hidden>
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="block h-1.5 w-1.5 rounded-full bg-qsolar-muted animate-pulse"
                    style={{ animationDelay: `${d * 200}ms` }}
                  />
                ))}
              </span>
              <span>{lang === "ar" ? "يفكّر..." : "Thinking..."}</span>
            </div>
          )}

          {phase !== "thinking" &&
            visible.map((p, idx) => {
              if (!p) return null;
              const isLast = idx === visible.length - 1;
              return (
                <p
                  key={idx}
                  className="text-[12px] text-qsolar-text leading-relaxed"
                >
                  {p.split(/([0-9٠-٩۰-۹]+)/g).map((part, partIdx) =>
                    /[0-9٠-٩۰-۹]/.test(part) ? (
                      <strong key={partIdx} className="font-bold">
                        {part}
                      </strong>
                    ) : (
                      part
                    ),
                  )}
                  {phase === "writing" && isLast && (
                    <span
                      aria-hidden
                      className="inline-block w-[2px] h-[12px] align-middle bg-qsolar-orange ms-0.5 animate-pulse"
                    />
                  )}
                </p>
              );
            })}
        </div>
      )}
    </div>
  );
}
