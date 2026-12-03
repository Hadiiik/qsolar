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
import { useKeyboardOpen } from "@/hooks/useKeyboardOpen";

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
  const keyboardOpen = useKeyboardOpen();

  useEffect(() => {
    if (!isPending) setNavigatingHref(null);
  }, [isPending]);

  const handleNavClick = (href: string) => {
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
      className={[
        "fixed inset-x-0 bottom-0 z-40 border-t border-white/10",
        "bg-[rgba(28,28,30,0.85)] shadow-[0_-8px_24px_rgba(0,0,0,0.4)]",
        "backdrop-blur-xl backdrop-saturate-150",
        "transition-[transform,opacity] duration-200 ease-out",
        keyboardOpen
          ? "translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100",
      ].join(" ")}
      style={{
        paddingBottom: "var(--safe-bottom)",
        // منع ظهور الناف فوق الكيبورد على Android عند تقلّص viewport
        willChange: "transform, opacity",
      }}
      aria-hidden={keyboardOpen}
      // inert يمنع التفاعل والتركيز عند الإخفاء
      {...(keyboardOpen ? { inert: "" as unknown as boolean } : {})}
    >
      <ul className="mx-auto flex h-nav max-w-lg items-stretch px-2">
        {TABS.map((tab) => {
          let isActive = false;
          if (tab.href === "/main") {
            isActive = pathname === "/main" || pathname === "/main/";
          } else {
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
