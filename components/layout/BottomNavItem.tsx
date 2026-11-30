"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Icon } from "@phosphor-icons/react";

type Props = {
  href: string;
  label: string;
  icon: Icon;
  isActive: boolean;
  onActivate: () => void; // ⚡ جديد
};

export default function BottomNavItem({
  href,
  label,
  icon: Icon,
  isActive,
  onActivate,
}: Props) {
  return (
    <li className="flex-1">
      <Link
        href={href}
        onClick={onActivate} // ⚡ يُفعّل فوراً قبل التنقل
        aria-current={isActive ? "page" : undefined}
        className="group relative flex h-full select-none flex-col items-center justify-center gap-1 touch-manipulation"
      >
        {/* iOS highlight */}
        <motion.span
          aria-hidden
          className="absolute left-1/2 top-1/2 h-12 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/0"
          whileTap={{ backgroundColor: "rgba(255,255,255,0.08)" }}
          transition={{ duration: 0.12 }}
        />

        {/* الأيقونة */}
        <motion.span
          animate={{ scale: isActive ? 1.05 : 1 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className={`relative z-10 flex items-center justify-center ${
            isActive ? "text-qsolar-orange" : "text-qsolar-muted"
          }`}
          style={{ transition: "color 200ms cubic-bezier(0.2,0,0,1)" }}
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
