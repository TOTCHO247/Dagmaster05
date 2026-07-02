"use client";

import { usePathname, useRouter } from "next/navigation";
import { Menu, Bell, ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";

const ROUTE_LABELS: Record<string, string> = {
  "/admin": "Обзор",
  "/admin/applications": "Заявки мастеров",
  "/admin/masters": "Мастера",
  "/admin/requests": "Заявки клиентов",
  "/admin/categories": "Категории",
  "/admin/cities": "Города",
  "/admin/reviews": "Отзывы",
  "/admin/complaints": "Жалобы",
  "/admin/tariffs": "Тарифы и продвижение",
  "/admin/banners": "Реклама / Баннеры",
  "/admin/users": "Пользователи",
  "/admin/emails": "Email-уведомления",
  "/admin/pages": "Страницы сайта",
  "/admin/seo": "SEO",
  "/admin/settings": "Настройки",
  "/admin/logs": "Логи",
  "/admin/admins": "Администраторы",
};

interface Props {
  onMenuClick: () => void;
}

export function AdminHeader({ onMenuClick }: Props) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };
  const baseRoute = "/" + pathname.split("/").slice(1, 3).join("/");
  const pageLabel = ROUTE_LABELS[baseRoute] ?? "Панель управления";

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-3 shrink-0">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      <h1 className="text-sm font-semibold text-slate-900 flex-1">{pageLabel}</h1>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Открыть сайт</span>
        </Link>

        <button className="relative p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors">
          <Bell className="w-4.5 h-4.5" />
        </button>

        <div className="flex items-center gap-2 ml-1 pl-3 border-l border-slate-200">
          <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold">
            А
          </div>
          <span className="hidden sm:block text-sm font-medium text-slate-700">Администратор</span>
        </div>
        <button
          onClick={handleLogout}
          title="Выйти"
          className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
