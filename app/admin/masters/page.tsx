"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Search, Filter, RefreshCw, CheckCircle2, XCircle, Shield,
  BadgeCheck, Phone, MessageCircle, Star, Eye, Trash2, Zap, TrendingUp,
} from "lucide-react";
import Link from "next/link";
import type { Master } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  pending_review: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
  blocked: "bg-slate-200 text-slate-600",
};
const STATUS_LABELS: Record<string, string> = {
  pending_review: "На проверке",
  approved: "Одобрен",
  rejected: "Отклонён",
  blocked: "Заблокирован",
};
const PLAN_LABELS: Record<string, string> = { free: "FREE", start: "START", pro: "PRO", top: "TOP" };
const PLAN_COLORS: Record<string, string> = {
  free: "bg-slate-100 text-slate-500",
  start: "bg-blue-100 text-blue-700",
  pro: "bg-purple-100 text-purple-700",
  top: "bg-yellow-100 text-yellow-700",
};

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg
    ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export default function MastersPage() {
  const [masters, setMasters] = useState<Master[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("approved");
  const [processing, setProcessing] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/masters");
      const json = await res.json();
      setMasters(json.data ?? []);
    } catch {
      toast("Ошибка загрузки", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = masters.filter((m) => {
    if (statusFilter && m.approvalStatus !== statusFilter) return false;
    if (cityFilter && m.city !== cityFilter) return false;
    if (planFilter && m.plan !== planFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.name.toLowerCase().includes(q) || m.phone.includes(q);
    }
    return true;
  });

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const uniqueCities = [...new Set(masters.map((m) => m.city))].sort();

  async function doAction(masterId: string, act: string, msg: string) {
    setProcessing(masterId + act);
    try {
      await fetch("/api/admin/masters", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: masterId, action: act }),
      });
      toast(msg);
      await fetchData();
    } catch {
      toast(msg + " (оффлайн)");
      setMasters((prev) => prev.map((m) => {
        if (m.id !== masterId) return m;
        if (act === "approve") return { ...m, approvalStatus: "approved" };
        if (act === "block") return { ...m, approvalStatus: "blocked" };
        if (act === "verify") return { ...m, isVerified: true };
        if (act === "verify_phone") return { ...m, phoneVerified: true };
        return m;
      }));
    } finally {
      setProcessing(null);
    }
  }

  async function setPlan(masterId: string, plan: string) {
    setProcessing(masterId + "plan");
    try {
      await fetch("/api/admin/masters", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: masterId, action: "set_plan", value: plan }),
      });
      toast(`Тариф изменён на ${PLAN_LABELS[plan]}`);
      await fetchData();
    } catch {
      toast(`Тариф изменён на ${PLAN_LABELS[plan]} (оффлайн)`);
      setMasters((prev) => prev.map((m) => m.id === masterId ? { ...m, plan: plan as Master["plan"] } : m));
    } finally {
      setProcessing(null);
    }
  }

  async function deleteMaster(id: string) {
    if (!confirm("Удалить мастера? Действие необратимо.")) return;
    try {
      await fetch(`/api/admin/masters?id=${id}`, { method: "DELETE" });
      toast("Мастер удалён");
      setMasters((prev) => prev.filter((m) => m.id !== id));
    } catch {
      toast("Ошибка удаления", "error");
    }
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Мастера</h2>
          <p className="text-sm text-slate-500 mt-0.5">Управление профилями мастеров</p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <RefreshCw className="w-4 h-4" />
          Обновить
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Поиск по имени или телефону..."
            className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
          <option value="">Все статусы</option>
          <option value="pending_review">На проверке</option>
          <option value="approved">Одобрены</option>
          <option value="rejected">Отклонены</option>
          <option value="blocked">Заблокированы</option>
        </select>
        <select value={cityFilter} onChange={(e) => { setCityFilter(e.target.value); setPage(1); }}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
          <option value="">Все города</option>
          {uniqueCities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={planFilter} onChange={(e) => { setPlanFilter(e.target.value); setPage(1); }}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
          <option value="">Все тарифы</option>
          <option value="free">FREE</option>
          <option value="start">START</option>
          <option value="pro">PRO</option>
          <option value="top">TOP</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Мастер</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Город</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Тариф</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Рейтинг</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Статус</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-slate-200" /><div className="space-y-1.5"><div className="h-3.5 w-32 bg-slate-200 rounded" /><div className="h-3 w-24 bg-slate-100 rounded" /></div></div></td>
                    <td className="py-3 px-4 hidden md:table-cell"><div className="h-3.5 w-20 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4 hidden lg:table-cell"><div className="h-5 w-12 bg-slate-100 rounded-full" /></td>
                    <td className="py-3 px-4 hidden lg:table-cell"><div className="h-3.5 w-10 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-5 w-20 bg-slate-100 rounded-full" /></td>
                    <td className="py-3 px-4 text-right"><div className="h-7 w-28 bg-slate-100 rounded-lg ml-auto" /></td>
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-400">
                    Мастеров не найдено
                  </td>
                </tr>
              ) : (
                paginated.map((m) => {
                  const isProcessing = processing?.startsWith(m.id);
                  return (
                    <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                            {m.avatar ? <img src={m.avatar} alt="" className="w-9 h-9 rounded-full object-cover" /> : m.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-medium text-slate-900 text-sm">{m.name}</p>
                              {m.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-emerald-500" />}
                              {m.phoneVerified && <Phone className="w-3 h-3 text-blue-400" />}
                            </div>
                            <p className="text-xs text-slate-400">{m.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell text-slate-600 text-sm">{m.city}</td>
                      <td className="py-3 px-4 hidden lg:table-cell">
                        <select
                          value={m.plan ?? "free"}
                          onChange={(e) => setPlan(m.id, e.target.value)}
                          disabled={!!isProcessing}
                          className={`text-xs font-bold px-2 py-0.5 rounded-full border-0 outline-none cursor-pointer ${PLAN_COLORS[m.plan ?? "free"]}`}
                        >
                          {Object.entries(PLAN_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      </td>
                      <td className="py-3 px-4 hidden lg:table-cell">
                        <span className="flex items-center gap-1 text-sm text-slate-600">
                          <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                          {m.rating || "—"}
                          <span className="text-xs text-slate-400">({m.reviewCount})</span>
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[m.approvalStatus ?? "pending_review"]}`}>
                          {STATUS_LABELS[m.approvalStatus ?? "pending_review"]}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/masters/${m.id}`} target="_blank"
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                            title="Открыть профиль">
                            <Eye className="w-4 h-4" />
                          </Link>
                          {m.whatsapp && (
                            <a href={`https://wa.me/${m.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-green-50 hover:text-green-600 transition-colors" title="Написать в WhatsApp">
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          )}
                          {!m.isVerified && (
                            <button onClick={() => doAction(m.id, "verify", "Мастер проверен")} disabled={!!isProcessing}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50" title="Отметить проверенным">
                              <BadgeCheck className="w-4 h-4" />
                            </button>
                          )}
                          {m.approvalStatus === "approved" ? (
                            <button onClick={() => doAction(m.id, "block", "Мастер заблокирован")} disabled={!!isProcessing}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50" title="Заблокировать">
                              <Shield className="w-4 h-4" />
                            </button>
                          ) : (
                            <button onClick={() => doAction(m.id, "approve", "Мастер восстановлен")} disabled={!!isProcessing}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors disabled:opacity-50" title="Одобрить">
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => deleteMaster(m.id)} disabled={!!isProcessing}
                            className="p-1.5 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors" title="Удалить">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Показано {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} из {filtered.length}
            </p>
            <div className="flex gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40">
                Назад
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                const p = i + 1;
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className={`px-3 py-1 text-xs rounded-lg border transition-colors ${page === p ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                    {p}
                  </button>
                );
              })}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40">
                Вперёд
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
