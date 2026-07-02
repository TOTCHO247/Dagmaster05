"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, ClipboardList, Users, MessageSquare, Grid3x3,
  MapPin, Star, AlertTriangle, CreditCard, Image, UserCog, Mail,
  FileText, Search, Settings, ScrollText, Shield, X, LogOut, Zap,
} from "lucide-react";

type Counts = {
  pendingApplications: number;
  newComplaints: number;
  pendingReviews: number;
};

const navItems = [
  { href: "/admin", label: "Обзор", icon: LayoutDashboard, exact: true },
  { href: "/admin/applications", label: "Заявки мастеров", icon: ClipboardList, countKey: "pendingApplications" },
  { href: "/admin/masters", label: "Мастера", icon: Users },
  { href: "/admin/requests", label: "Заявки клиентов", icon: MessageSquare },
  { href: "/admin/categories", label: "Категории", icon: Grid3x3 },
  { href: "/admin/cities", label: "Города", icon: MapPin },
  { href: "/admin/reviews", label: "Отзывы", icon: Star, countKey: "pendingReviews" },
  { href: "/admin/complaints", label: "Жалобы", icon: AlertTriangle, countKey: "newComplaints" },
  { href: "/admin/tariffs", label: "Тарифы и продвижение", icon: CreditCard },
  { href: "/admin/banners", label: "Реклама / Баннеры", icon: Image },
  { href: "/admin/users", label: "Пользователи", icon: UserCog },
  { href: "/admin/emails", label: "Email-уведомления", icon: Mail },
  { href: "/admin/pages", label: "Страницы сайта", icon: FileText },
  { href: "/admin/seo", label: "SEO", icon: Search },
  { href: "/admin/settings", label: "Настройки", icon: Settings },
  { href: "/admin/logs", label: "Логи", icon: ScrollText },
  { href: "/admin/admins", label: "Администраторы", icon: Shield },
];

function logout() {
  sessionStorage.removeItem("dagmaster_admin_auth");
  window.location.reload();
}

interface Props {
  counts?: Counts;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function AdminSidebar({ counts, mobileOpen, onMobileClose }: Props) {
  const pathname = usePathname() ?? "/";

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(href + "/");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-tight">Мастер 05</p>
            <p className="text-[10px] text-slate-400 leading-tight">Панель управления</p>
          </div>
        </div>
        <button
          onClick={onMobileClose}
          className="md:hidden text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon, exact, countKey }) => {
          const active = isActive(href, exact);
          const badge = countKey ? counts?.[countKey as keyof Counts] : 0;
          return (
            <Link
              key={href}
              href={href}
              onClick={onMobileClose}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all group ${
                active
                  ? "bg-emerald-50 text-emerald-700 border-l-2 border-emerald-600 ml-[-1px] pl-[11px]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"}`} />
              <span className="flex-1 truncate">{label}</span>
              {badge && badge > 0 ? (
                <span className="min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                  {badge > 99 ? "99+" : badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-slate-100">
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Выйти из панели</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 bg-white border-r border-slate-200 flex-col h-full">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={onMobileClose} />
          <aside className="relative w-64 bg-white h-full shadow-xl flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}
