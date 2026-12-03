// components/ui/PullToRefresh.tsx
"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PullToRefreshProps {
  children: React.ReactNode;
  threshold?: number;
  maxPull?: number;
  onRefresh?: () => Promise<void> | void;
  platform?: "auto" | "ios" | "android";
}

type RefreshState = "idle" | "pulling" | "ready" | "refreshing" | "completed";

function detectPlatform(): "ios" | "android" {
  if (typeof navigator === "undefined") return "android";
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return /Safari/.test(ua) && !/Chrome/.test(ua) ? "ios" : "android";
}

/**
 * يرجع أعلى قيمة scrollTop فعلية في الصفحة:
 * - window إن كانت هي التي تسكرول
 * - أو أقرب سلف قابل للسكرول
 * - أو أي عنصر لديه scrollTop > 0 (fallback)
 */
function getScrollTop(startEl: HTMLElement | null): number {
  if (typeof window === "undefined") return 0;

  const winTop = window.scrollY || document.documentElement.scrollTop || 0;
  if (winTop > 0) return winTop;

  let node: HTMLElement | null = startEl;
  while (node && node !== document.body) {
    if (node.scrollTop > 0) return node.scrollTop;
    node = node.parentElement;
  }

  // fallback: أي عنصر في الصفحة لديه scrollTop > 0
  const all = document.querySelectorAll<HTMLElement>("*");
  for (let i = 0; i < all.length; i++) {
    const n = all[i];
    if (n.scrollTop > 0) return n.scrollTop;
  }
  return 0;
}

function QMark({
  size = 26,
  strokeWidth = 3,
  color = "#8E8E93",
  progress = 1,
}: {
  size?: number;
  strokeWidth?: number;
  color?: string;
  progress?: number;
}) {
  const circleProgress = Math.min(progress / 0.78, 1);
  const tailProgress = Math.max(0, (progress - 0.78) / 0.22);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ overflow: "visible", display: "block" }}
    >
      <circle
        cx="12"
        cy="11"
        r="7.1"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - circleProgress}
        transform="rotate(45 12 11)"
        style={{ transition: "stroke 0.35s ease" }}
      />
      <line
        x1="16.2"
        y1="15.2"
        x2="20.8"
        y2="19.8"
        stroke={color}
        strokeWidth={strokeWidth + 0.5}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - tailProgress}
        style={{ transition: "stroke 0.35s ease" }}
      />
      {tailProgress > 0.35 && (
        <circle
          cx="20.8"
          cy="19.8"
          r={Math.max(0.75, strokeWidth * 0.32)}
          fill={color}
          opacity={Math.min(tailProgress, 1)}
        />
      )}
    </svg>
  );
}

function IosIndicator({
  state,
  progress,
}: {
  state: RefreshState;
  progress: number;
}) {
  const isRefreshing = state === "refreshing";
  const isReady = state === "ready";
  const isCompleted = state === "completed";

  const color = isCompleted
    ? "#34C759"
    : isReady || isRefreshing
      ? "#1C1C1E"
      : "#8E8E93";

  const drawProgress = isReady || isRefreshing || isCompleted ? 1 : progress;

  return (
    <motion.div
      className="relative flex items-center justify-center"
      animate={
        isRefreshing
          ? { scale: [1, 1.08, 1], opacity: [0.75, 1, 0.75] }
          : isCompleted
            ? { scale: [1, 1.15, 1], opacity: [1, 1, 0.9] }
            : isReady
              ? { scale: [1, 1.12, 1], opacity: 1 }
              : { scale: 1, opacity: 1 }
      }
      transition={
        isRefreshing
          ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
          : isCompleted
            ? { duration: 0.4, ease: "easeOut" }
            : isReady
              ? { duration: 0.35, ease: "easeOut" }
              : { duration: 0.2 }
      }
    >
      <QMark
        size={26}
        strokeWidth={2.8}
        color={color}
        progress={drawProgress}
      />
    </motion.div>
  );
}

function AndroidIndicator({
  state,
  progress,
}: {
  state: RefreshState;
  progress: number;
}) {
  const isRefreshing = state === "refreshing";
  const isReady = state === "ready";
  const isCompleted = state === "completed";

  const color = isCompleted ? "#22C55E" : "#FF8A00";
  const ringColor = isCompleted ? "#22C55E" : "#FF8A00";

  const drawProgress =
    isReady || isRefreshing || isCompleted ? 1 : Math.min(progress / 0.9, 1);

  const r = 14;
  const circumference = 2 * Math.PI * r;

  return (
    <motion.div
      className="relative flex items-center justify-center"
      style={{ width: 36, height: 36 }}
      animate={
        isCompleted
          ? { scale: [1, 1.12, 1], opacity: [1, 1, 0.9] }
          : isReady
            ? { scale: [1, 1.08, 1] }
            : { scale: 1 }
      }
      transition={
        isCompleted
          ? { duration: 0.4, ease: "easeOut" }
          : { duration: 0.35, ease: "easeOut" }
      }
    >
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        className="absolute inset-0"
        style={{ overflow: "visible" }}
      >
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke="rgba(255, 138, 0, 0.15)"
          strokeWidth="2"
        />

        {!isRefreshing && !isCompleted && (
          <circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            stroke={ringColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform="rotate(-90 18 18)"
            style={{ transition: "stroke-dashoffset 0.1s linear" }}
          />
        )}

        {isRefreshing && (
          <motion.circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            stroke={ringColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.28} ${circumference * 0.72}`}
            animate={{ rotate: 360 }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "18px 18px" }}
          />
        )}

        {isCompleted && (
          <circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            stroke={ringColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity={0.6}
          />
        )}
      </svg>

      <motion.div
        animate={
          isRefreshing
            ? { scale: [1, 1.06, 1], opacity: [0.85, 1, 0.85] }
            : { scale: 1, opacity: 1 }
        }
        transition={
          isRefreshing
            ? { duration: 1.3, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.2 }
        }
      >
        <QMark
          size={21}
          strokeWidth={3}
          color={color}
          progress={drawProgress}
        />
      </motion.div>
    </motion.div>
  );
}

/* ==================== Main ==================== */
export default function PullToRefresh({
  children,
  threshold = 80,
  maxPull = 140,
  onRefresh,
  platform = "auto",
}: PullToRefreshProps) {
  const [state, setState] = useState<RefreshState>("idle");
  const [pullDistance, setPullDistance] = useState(0);
  const startY = useRef<number | null>(null);
  const currentY = useRef(0);
  const isRefreshing = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const resolvedPlatform = useMemo(
    () => (platform === "auto" ? detectPlatform() : platform),
    [platform],
  );

  // منع pull-to-refresh الافتراضي للمتصفح فقط عند السحب للأسفل من أعلى الصفحة
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onTouchMove = (e: TouchEvent) => {
      if (startY.current === null || isRefreshing.current) return;

      const scrollTop = getScrollTop(el);
      if (scrollTop > 0) return;

      const deltaY = e.touches[0].clientY - startY.current;
      if (deltaY > 0) e.preventDefault();
    };

    el.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => el.removeEventListener("touchmove", onTouchMove);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const scrollTop = getScrollTop(containerRef.current);
    if (scrollTop <= 0 && !isRefreshing.current) {
      startY.current = e.touches[0].clientY;
      currentY.current = 0;
    } else {
      startY.current = null;
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (isRefreshing.current) return;

      // ← تحقق حاسم: إذا لم نكن في الأعلى، ألغِ السحب
      const scrollTop = getScrollTop(containerRef.current);
      if (scrollTop > 0) {
        if (startY.current !== null) {
          startY.current = null;
          currentY.current = 0;
          setPullDistance(0);
          setState("idle");
        }
        return;
      }

      if (startY.current === null) return;

      const deltaY = e.touches[0].clientY - startY.current;

      if (deltaY <= 0) {
        if (pullDistance > 0) {
          setPullDistance(0);
          setState("idle");
        }
        return;
      }

      const adjusted = Math.min(
        maxPull,
        maxPull * (1 - Math.exp(-deltaY / maxPull)),
      );
      currentY.current = adjusted;
      setPullDistance(adjusted);

      if (adjusted >= threshold && state !== "ready") {
        setState("ready");
        navigator.vibrate?.([20]);
      } else if (adjusted < threshold && state === "ready") {
        setState("pulling");
      } else if (adjusted < threshold && state === "idle") {
        setState("pulling");
      }
    },
    [state, threshold, maxPull, pullDistance],
  );

  const finishRefresh = useCallback(() => {
    setState("completed");
    setTimeout(() => {
      setPullDistance(0);
      setState("idle");
      isRefreshing.current = false;
    }, 420);
  }, []);

  const handleTouchEnd = useCallback(async () => {
    // ← التحقق الحاسم: لا تحديث إلا إذا كنا في أعلى الصفحة الآن
    const scrollTop = getScrollTop(containerRef.current);
    const canRefresh = scrollTop <= 0;

    if (
      startY.current !== null &&
      currentY.current >= threshold &&
      canRefresh &&
      !isRefreshing.current
    ) {
      isRefreshing.current = true;
      setState("refreshing");
      setPullDistance(threshold);

      try {
        if (onRefresh) await onRefresh();
        else {
          window.dispatchEvent(new CustomEvent("qsolar-refresh"));
          await new Promise((r) => setTimeout(r, 900));
        }
      } finally {
        finishRefresh();
      }
    } else {
      setPullDistance(0);
      setState("idle");
    }

    startY.current = null;
    currentY.current = 0;
  }, [threshold, onRefresh, finishRefresh]);

  const isActive =
    state === "pulling" ||
    state === "ready" ||
    state === "refreshing" ||
    state === "completed";

  const progress = Math.min(pullDistance / threshold, 1);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        touchAction: "pan-y",
        overscrollBehaviorY: "contain",
      }}
    >
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-x-0 top-0 z-10 flex items-center justify-center pointer-events-none"
            style={{ height: Math.max(pullDistance, threshold) }}
          >
            {resolvedPlatform === "ios" ? (
              <IosIndicator state={state} progress={progress} />
            ) : (
              <AndroidIndicator state={state} progress={progress} />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={{ y: pullDistance }}
        transition={{ type: "spring", stiffness: 340, damping: 36, mass: 0.65 }}
        style={{ willChange: "transform" }}
      >
        {children}
      </motion.div>
    </div>
  );
}
