"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Wrench, Plus, User, LogOut, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthModal } from "@/components/ui/AuthModal";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/masters", label: "Мастера" },
  { href: "/categories", label: "Услуги" },
  { href: "/requests", label: "Заявки" },
  { href: "/promotions", label: "Акции" },
  { href: "/prices", label: "Цены" },
];

interface AuthUser {
  email: string;
  name: string;
  role: "customer" | "master";
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [authModal, setAuthModal] = useState<{ open: boolean; tab: "login" | "register" }>({ open: false, tab: "login" });
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    try {
      const stored = localStorage.getItem("dagmaster_user");
      if (stored) setUser(JSON.parse(stored));
      else setUser(null);
    } catch {
      /* noop */
    }
  }, [pathname]);

  if (pathname?.startsWith("/admin")) return null;

  const logout = () => {
    localStorage.removeItem("dagmaster_user");
    setUser(null);
    setAccountOpen(false);
    router.push("/");
  };

  const dashboardHref = user?.role === "master" ? "/dashboard/master" : "/dashboard/customer";
  const isMaster = user?.role === "master";

  const openAuth = (tab: "login" | "register" = "login") => {
    setOpen(false);
    setAuthModal({ open: true, tab });
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="h-9 w-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-sm">
                <Wrench className="h-5 w-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <span className="font-extrabold text-slate-900 text-lg leading-none">Мастер</span>
                <span className="font-extrabold text-emerald-600 text-lg leading-none"> 05</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    pathname === link.href || pathname?.startsWith(link.href + "/")
                      ? "bg-emerald-50 text-emerald-700"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2">
              {/* Кнопку "Оставить заявку" показываем только не-мастерам */}
              {!isMaster && (
                <Link href="/create-request">
                  <Button size="default" className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    Оставить заявку
                  </Button>
                </Link>
              )}

              {user && (
                <Link
                  href="/messages"
                  className="relative p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                  title="Сообщения"
                >
                  <MessageSquare className="h-5 w-5 text-slate-600" />
                </Link>
              )}

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setAccountOpen((v) => !v)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700"
                  >
                    <User className="h-4 w-4 text-emerald-600" />
                    <span className="max-w-28 truncate">{user.name || user.email}</span>
                  </button>
                  {accountOpen && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1 z-50">
                      <Link
                        href={dashboardHref}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                        onClick={() => setAccountOpen(false)}
                      >
                        <User className="h-4 w-4 text-slate-400" />
                        Личный кабинет
                      </Link>
                      <hr className="my-1 border-slate-100" />
                      <button
                        onClick={logout}
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Выйти
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Button variant="ghost" size="default" onClick={() => openAuth("login")}>
                    Войти
                  </Button>
                  <Button variant="outline" size="default" onClick={() => openAuth("register")}>
                    Регистрация
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Actions */}
            <div className="flex md:hidden items-center gap-2">
              {!isMaster && (
                <Link href="/create-request">
                  <Button size="sm" className="h-9 w-9 p-0">
                    <Plus className="h-4 w-4" />
                  </Button>
                </Link>
              )}
              <button
                onClick={() => setOpen(!open)}
                className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="Меню"
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="px-4 py-3 space-y-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "bg-emerald-50 text-emerald-700"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="border-t border-slate-100 pt-3 mt-3 flex flex-col gap-2">
                {!isMaster && (
                  <Link href="/create-request" onClick={() => setOpen(false)}>
                    <Button className="w-full">Оставить заявку</Button>
                  </Link>
                )}
                {user ? (
                  <>
                    <Link href={dashboardHref} onClick={() => setOpen(false)}>
                      <Button variant="outline" className="w-full gap-2">
                        <User className="h-4 w-4" />
                        Личный кабинет
                      </Button>
                    </Link>
                    <Button variant="ghost" className="w-full text-red-500 gap-2" onClick={logout}>
                      <LogOut className="h-4 w-4" />
                      Выйти
                    </Button>
                  </>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="ghost" className="flex-1" onClick={() => openAuth("login")}>
                      Войти
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={() => openAuth("register")}>
                      Регистрация
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {accountOpen && (
          <div className="fixed inset-0 z-40" onClick={() => setAccountOpen(false)} />
        )}
      </header>

      <AuthModal
        open={authModal.open}
        onClose={() => setAuthModal((s) => ({ ...s, open: false }))}
        defaultTab={authModal.tab}
      />
    </>
  );
}
