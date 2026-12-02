"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Icon } from "@phosphor-icons/react";

type Props = {
  href: string;
  label: string;
  icon: Icon;
  isActive: boolean;
  isNavigating: boolean;
  onActivate: () => void;
};

export default function BottomNavItem({
  href,
  label,
  icon: Icon,
  isActive,
  isNavigating,
  onActivate,
}: Props) {
  // اللون الهدف: برتقالي إذا نشط أو قيد التنقل، وإلا رمادي
  const targetColor =
    isActive || isNavigating
      ? "var(--qsolar-orange, #FF8A00)"
      : "var(--qsolar-muted, #8E8E93)";

  return (
    <li className="flex-1">
      <Link
        href={href}
        onClick={(e) => {
          e.preventDefault();
          onActivate();
        }}
        aria-current={isActive ? "page" : undefined}
        className="group relative flex h-full select-none flex-col items-center justify-center gap-1 touch-manipulation"
      >
        {/* iOS highlight effect */}
        <motion.span
          aria-hidden
          className="absolute left-1/2 top-1/2 h-12 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/0"
          whileTap={{ backgroundColor: "rgba(255,255,255,0.08)" }}
          transition={{ duration: 0.12 }}
        />

        {/* الأيقونة — نبضة لون بين البرتقالي والأبيض أثناء التنقل */}
        <motion.span
          animate={{
            scale: isActive ? 1.05 : 1,
            color: isNavigating
              ? ["#FF8A00", "#FFFFFF", "#FF8A00"] // نبضة برتقالي → أبيض → برتقالي
              : targetColor,
          }}
          whileTap={{ scale: 0.92 }}
          transition={
            isNavigating
              ? {
                  color: {
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    times: [0, 0.5, 1],
                  },
                }
              : {
                  duration: 0.2,
                  ease: [0.2, 0, 0, 1],
                }
          }
          className="relative z-10 flex items-center justify-center h-6 w-6"
        >
          <Icon size={22} weight={isActive ? "fill" : "regular"} />
        </motion.span>

        {/* النص */}
        <span
          className={`relative z-10 text-[10px] leading-none transition-colors duration-200 ease-ios ${
            isActive
              ? "font-semibold text-qsolar-orange"
              : "font-medium text-qsolar-muted"
          }`}
        >
          {label}
        </span>
      </Link>
    </li>
  );
}
