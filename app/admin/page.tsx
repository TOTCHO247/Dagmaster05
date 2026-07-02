"use client";

import { useEffect, useState } from "react";
import {
  Users, ClipboardList, CheckCircle2, XCircle, AlertTriangle,
  MessageSquare, Star, Mail, TrendingUp, Clock, ArrowRight, Zap,
} from "lucide-react";
import Link from "next/link";

type Stats = {
  totalMasters: number;
  pendingMasters: number;
  approvedMasters: number;
  rejectedMasters: number;
  blockedMasters: number;
  proMasters: number;
  totalRequests: number;
  totalCategories: number;
  totalEmailLogs: number;
  newComplaints: number;
  recentMasters: { id: string; name: string; city: string; phone: string; approvalStatus: string; createdAt: string }[];
  recentRequests: { id: string; title: string; categoryName: string; city: string; status: string; createdAt: string }[];
};

const APPROVAL_COLORS: Record<string, string> = {
  pending_review: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
  blocked: "bg-slate-200 text-slate-600",
};
const APPROVAL_LABELS: Record<string, string> = {
  pending_review: "На проверке",
  approved: "Одобрен",
  rejected: "Отклонён",
  blocked: "Заблокирован",
};
const REQUEST_STATUS_COLORS: Record<string, string> = {
  open: "bg-blue-100 text-blue-700",
  in_progress: "bg-amber-100 text-amber-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-slate-200 text-slate-600",
};
const REQUEST_STATUS_LABELS: Record<string, string> = {
  open: "Открыта",
  in_progress: "В работе",
  completed: "Завершена",
  cancelled: "Отменена",
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "только что";
  if (min < 60) return `${min} мин назад`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} ч назад`;
  return `${Math.floor(hrs / 24)} дн назад`;
}

function StatCard({ icon: Icon, label, value, sub, color, href }: {
  icon: React.ElementType; label: string; value: number | string;
  sub?: string; color: string; href?: string;
}) {
  const content = (
    <div className={`bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow ${href ? "cursor-pointer" : ""}`}>
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        {href && <ArrowRight className="w-4 h-4 text-slate-300 mt-1" />}
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse">
      <div className="w-10 h-10 rounded-lg bg-slate-200" />
      <div className="mt-3 space-y-2">
        <div className="h-7 w-16 bg-slate-200 rounded" />
        <div className="h-4 w-24 bg-slate-100 rounded" />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Обзор</h2>
        <p className="text-sm text-slate-500 mt-0.5">Сводная статистика по сервису Мастер 05</p>
      </div>

      {/* Stats grid row 1 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {loading ? (
          <>
            <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
          </>
        ) : (
          <>
            <StatCard icon={Users} label="Всего мастеров" value={stats?.totalMasters ?? 0} color="bg-blue-50 text-blue-600" href="/admin/masters" />
            <StatCard icon={Clock} label="На проверке" value={stats?.pendingMasters ?? 0} sub="Ожидают одобрения" color="bg-amber-50 text-amber-600" href="/admin/applications" />
            <StatCard icon={CheckCircle2} label="Одобрены" value={stats?.approvedMasters ?? 0} color="bg-emerald-50 text-emerald-600" href="/admin/masters" />
            <StatCard icon={XCircle} label="Заблокированы" value={stats?.blockedMasters ?? 0} color="bg-red-50 text-red-600" href="/admin/masters" />
          </>
        )}
      </div>

      {/* Stats grid row 2 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {loading ? (
          <>
            <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
          </>
        ) : (
          <>
            <StatCard icon={MessageSquare} label="Заявки клиентов" value={stats?.totalRequests ?? 0} color="bg-purple-50 text-purple-600" href="/admin/requests" />
            <StatCard icon={Zap} label="PRO-мастера" value={stats?.proMasters ?? 0} color="bg-yellow-50 text-yellow-600" href="/admin/tariffs" />
            <StatCard icon={AlertTriangle} label="Новые жалобы" value={stats?.newComplaints ?? 0} color="bg-orange-50 text-orange-600" href="/admin/complaints" />
            <StatCard icon={Mail} label="Отправлено писем" value={stats?.totalEmailLogs ?? 0} color="bg-sky-50 text-sky-600" href="/admin/emails" />
          </>
        )}
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent applications */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-slate-400" />
              Последние заявки мастеров
            </h3>
            <Link href="/admin/applications" className="text-xs text-emerald-600 hover:underline font-medium">
              Все заявки
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-5 py-3 animate-pulse flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-32 bg-slate-200 rounded" />
                    <div className="h-3 w-24 bg-slate-100 rounded" />
                  </div>
                  <div className="h-5 w-20 bg-slate-100 rounded-full" />
                </div>
              ))
            ) : stats?.recentMasters.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-400">Нет заявок мастеров</div>
            ) : (
              stats?.recentMasters.map((m) => (
                <Link key={m.id} href="/admin/applications" className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {m.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{m.name}</p>
                    <p className="text-xs text-slate-400">{m.city} · {timeAgo(m.createdAt)}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${APPROVAL_COLORS[m.approvalStatus] ?? "bg-slate-100 text-slate-500"}`}>
                    {APPROVAL_LABELS[m.approvalStatus] ?? m.approvalStatus}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent requests */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-slate-400" />
              Последние заявки клиентов
            </h3>
            <Link href="/admin/requests" className="text-xs text-emerald-600 hover:underline font-medium">
              Все заявки
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-5 py-3 animate-pulse flex items-center gap-3">
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-40 bg-slate-200 rounded" />
                    <div className="h-3 w-28 bg-slate-100 rounded" />
                  </div>
                  <div className="h-5 w-16 bg-slate-100 rounded-full" />
                </div>
              ))
            ) : stats?.recentRequests.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-400">Нет заявок клиентов</div>
            ) : (
              stats?.recentRequests.map((r) => (
                <Link key={r.id} href="/admin/requests" className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{r.title}</p>
                    <p className="text-xs text-slate-400">{r.categoryName} · {r.city} · {timeAgo(r.createdAt)}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${REQUEST_STATUS_COLORS[r.status] ?? "bg-slate-100 text-slate-500"}`}>
                    {REQUEST_STATUS_LABELS[r.status] ?? r.status}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-slate-400" />
          Быстрые действия
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {[
            { href: "/admin/applications", label: "Проверить заявки", icon: ClipboardList, color: "text-amber-600 bg-amber-50" },
            { href: "/admin/complaints", label: "Жалобы", icon: AlertTriangle, color: "text-orange-600 bg-orange-50" },
            { href: "/admin/reviews", label: "Отзывы", icon: Star, color: "text-yellow-600 bg-yellow-50" },
            { href: "/admin/categories", label: "Категории", icon: Users, color: "text-blue-600 bg-blue-50" },
            { href: "/admin/settings", label: "Настройки", icon: TrendingUp, color: "text-slate-600 bg-slate-100" },
            { href: "/admin/emails", label: "Email-логи", icon: Mail, color: "text-sky-600 bg-sky-50" },
          ].map(({ href, label, icon: Icon, color }) => (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-slate-50 transition-colors text-center"
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs text-slate-600 font-medium leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
