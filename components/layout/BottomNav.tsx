"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  House,
  SealCheck,
  Calculator,
  BookOpen,
  User,
} from "@phosphor-icons/react";
import BottomNavItem from "@/components/layout/BottomNavItem";

const TABS = [
  { href: "/main", label: "الرئيسية", icon: House },
  { href: "/main/verify", label: "التحقق", icon: SealCheck },
  { href: "/main/calculator", label: "الحاسبة", icon: Calculator },
  { href: "/main/guide", label: "الأعطال", icon: BookOpen },
  { href: "/main/account", label: "الحساب", icon: User },
] as const;

export default function BottomNav() {
  const pathname = usePathname();
  const [activeHref, setActiveHref] = useState<string>(pathname);

  useEffect(() => {
    setActiveHref(pathname);
  }, [pathname]);

  const isTabActive = (href: string) => {
    // الرئيسية: تطابق دقيق /main أو /main/
    if (href === "/main") {
      return activeHref === "/main" || activeHref === "/main/";
    }
    // الباقي: تطابق أو مسار فرعي
    return activeHref === href || activeHref.startsWith(href + "/");
  };

  return (
    <nav
      role="navigation"
      aria-label="التنقل الرئيسي"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[rgba(28,28,30,0.85)] shadow-[0_-8px_24px_rgba(0,0,0,0.4)] backdrop-blur-xl backdrop-saturate-150"
      style={{ paddingBottom: "var(--safe-bottom)" }}
    >
      <ul className="mx-auto flex h-nav max-w-lg items-stretch px-2">
        {TABS.map((tab) => (
          <BottomNavItem
            key={tab.href}
            href={tab.href}
            label={tab.label}
            icon={tab.icon}
            isActive={isTabActive(tab.href)}
            onActivate={() => setActiveHref(tab.href)}
          />
        ))}
      </ul>
    </nav>
  );
}
