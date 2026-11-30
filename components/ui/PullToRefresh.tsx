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

/* ============================================================
 *  Q Logo — يُرسم تدريجياً، لا يدور أبداً
 *  البول (circle) يُرسم من 0% إلى 78%
 *  الذيل (tail) يُرسم من 78% إلى 100%
 * ============================================================ */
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
      {/* بول Q عريض وواضح */}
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
      {/* ذيل مائل وثقيل يعطي طابع ستايلايزد وبولد */}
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
      {/* رأس الذيل الصغير يعزّز وضوح حرف Q */}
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

/* ==================== iOS Indicator ==================== */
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

/* ==================== Android Indicator ==================== */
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
        {/* حلقة الخلفية */}
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke="rgba(255, 138, 0, 0.15)"
          strokeWidth="2"
        />

        {/* حلقة تقدّم تحددية أثناء السحب */}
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

        {/* حلقة Material غير محددة أثناء التحديث — تدور الحلقة فقط، لا Q */}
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

        {/* حلقة نجاح كاملة */}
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

      {/* شعار Q — يتنفّس فقط، لا يدور */}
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

  const resolvedPlatform = useMemo(
    () => (platform === "auto" ? detectPlatform() : platform),
    [platform],
  );

  // منع pull-to-refresh الافتراضي للمتصفح
  useEffect(() => {
    const preventDefault = (e: TouchEvent) => {
      if (state === "pulling" || state === "ready") e.preventDefault();
    };
    document.addEventListener("touchmove", preventDefault, { passive: false });
    return () => document.removeEventListener("touchmove", preventDefault);
  }, [state]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (window.scrollY === 0 && !isRefreshing.current) {
      startY.current = e.touches[0].clientY;
      setState("pulling");
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (startY.current === null || state === "refreshing") return;
      const deltaY = e.touches[0].clientY - startY.current;
      if (deltaY <= 0) return;

      // مقاومة أسّية ناعمة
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
      }
    },
    [state, threshold, maxPull],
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
    if (startY.current === null) return;

    if (currentY.current >= threshold && !isRefreshing.current) {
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
      className="relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: "pan-y" }}
    >
      {/* ===== المؤشر ===== */}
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

      {/* ===== المحتوى ===== */}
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
