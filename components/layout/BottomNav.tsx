"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition, useEffect } from "react";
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
  { href: "/main/calculator", label: "الأدوات", icon: Calculator },
  { href: "/main/guide", label: "الأعطال", icon: BookOpen },
  { href: "/main/account", label: "الحساب", icon: User },
] as const;

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [navigatingHref, setNavigatingHref] = useState<string | null>(null);

  // إيقاف حالة التنقل عند اكتمال التحميل
  useEffect(() => {
    if (!isPending) {
      setNavigatingHref(null);
    }
  }, [isPending]);

  const handleNavClick = (href: string) => {
    // منع الضغط المتكرر على نفس الصفحة
    if (navigatingHref === href) return;

    setNavigatingHref(href);
    startTransition(() => {
      router.push(href);
    });
  };

  return (
    <nav
      role="navigation"
      aria-label="التنقل الرئيسي"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[rgba(28,28,30,0.85)] shadow-[0_-8px_24px_rgba(0,0,0,0.4)] backdrop-blur-xl backdrop-saturate-150"
      style={{ paddingBottom: "var(--safe-bottom)" }}
    >
      <ul className="mx-auto flex h-nav max-w-lg items-stretch px-2">
        {TABS.map((tab) => {
          // منطق دقيق لتحديد الصفحة النشطة
          let isActive = false;
          if (tab.href === "/main") {
            // الرئيسية تكون نشطة فقط إذا كان المسار /main أو /main/ بالضبط
            isActive = pathname === "/main" || pathname === "/main/";
          } else {
            // الصفحات الفرعية تكون نشطة إذا بدأ المسار بها
            isActive = pathname.startsWith(tab.href);
          }

          const isNavigatingToThis = navigatingHref === tab.href;

          return (
            <BottomNavItem
              key={tab.href}
              href={tab.href}
              label={tab.label}
              icon={tab.icon}
              isActive={isActive}
              isNavigating={isNavigatingToThis}
              onActivate={() => handleNavClick(tab.href)}
            />
          );
        })}
      </ul>
    </nav>
  );
}
