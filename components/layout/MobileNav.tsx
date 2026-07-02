"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, List, Users, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

const STATIC_ITEMS = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/requests", label: "Заявки", icon: List },
  { href: "/create-request", label: "Создать", icon: Plus, primary: true },
  { href: "/masters", label: "Мастера", icon: Users },
];

export function MobileNav() {
  const pathname = usePathname();
  const [profileHref, setProfileHref] = useState("/login");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("dagmaster_user");
      if (stored) {
        const user = JSON.parse(stored);
        setProfileHref(user.role === "master" ? "/dashboard/master" : "/dashboard/customer");
      } else {
        setProfileHref("/login");
      }
    } catch {
      setProfileHref("/login");
    }
  }, [pathname]);

  const NAV_ITEMS = [
    ...STATIC_ITEMS,
    { href: profileHref, label: "Профиль", icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-slate-200 pb-safe shadow-lg">
      <div className="flex items-center justify-around px-2 py-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon, primary }) => {
          const isActive = pathname === href;

          if (primary) {
            return (
              <Link key={href} href={href} className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200 -mt-5">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs mt-1 font-medium text-emerald-600">{label}</span>
              </Link>
            );
          }

          return (
            <Link key={href} href={href} className="flex flex-col items-center gap-1 min-w-[52px]">
              <div className={cn(
                "h-8 w-8 rounded-xl flex items-center justify-center transition-colors",
                isActive ? "bg-emerald-100" : "bg-transparent"
              )}>
                <Icon className={cn("h-5 w-5", isActive ? "text-emerald-700" : "text-slate-400")} />
              </div>
              <span className={cn("text-xs", isActive ? "text-emerald-700 font-semibold" : "text-slate-400")}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
