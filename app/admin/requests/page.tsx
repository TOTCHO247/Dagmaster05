"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, RefreshCw, MessageCircle, Phone, Trash2, Eye, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import type { ServiceRequest } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  open: "bg-blue-100 text-blue-700",
  in_progress: "bg-amber-100 text-amber-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-slate-200 text-slate-600",
};
const STATUS_LABELS: Record<string, string> = {
  open: "Открыта",
  in_progress: "В работе",
  completed: "Завершена",
  cancelled: "Отменена",
};
const URGENCY_LABEL: Record<string, string> = { normal: "Обычная", urgent: "Срочно" };

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg
    ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "только что";
  if (min < 60) return `${min} мин назад`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} ч назад`;
  return `${Math.floor(hrs / 24)} дн назад`;
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState("");
  const [page, setPage] = useState(1);
  const PER_PAGE = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/requests");
      const json = await res.json();
      setRequests(json.data ?? []);
    } catch {
      toast("Ошибка загрузки", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = requests.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (cityFilter && r.city !== cityFilter) return false;
    if (urgencyFilter && r.urgency !== urgencyFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.authorName.toLowerCase().includes(q) || r.categoryName.toLowerCase().includes(q);
    }
    return true;
  });

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const uniqueCities = [...new Set(requests.map((r) => r.city))].sort();

  async function changeStatus(id: string, status: string) {
    try {
      await fetch("/api/admin/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      toast("Статус обновлён");
      setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: status as ServiceRequest["status"] } : r));
    } catch {
      toast("Статус обновлён (оффлайн)");
      setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: status as ServiceRequest["status"] } : r));
    }
  }

  async function deleteRequest(id: string) {
    if (!confirm("Удалить заявку?")) return;
    try {
      await fetch(`/api/admin/requests?id=${id}`, { method: "DELETE" });
      toast("Заявка удалена");
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch {
      toast("Ошибка", "error");
    }
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Заявки клиентов</h2>
          <p className="text-sm text-slate-500 mt-0.5">Управление заявками на услуги мастеров</p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <RefreshCw className="w-4 h-4" />Обновить
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Поиск по задаче, клиенту, категории..."
            className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
          <option value="">Все статусы</option>
          <option value="open">Открыта</option>
          <option value="in_progress">В работе</option>
          <option value="completed">Завершена</option>
          <option value="cancelled">Отменена</option>
        </select>
        <select value={cityFilter} onChange={(e) => { setCityFilter(e.target.value); setPage(1); }}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
          <option value="">Все города</option>
          {uniqueCities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={urgencyFilter} onChange={(e) => { setUrgencyFilter(e.target.value); setPage(1); }}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
          <option value="">Срочность</option>
          <option value="urgent">Срочно</option>
          <option value="normal">Обычная</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Задача</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Клиент</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Категория</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Город</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Статус</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="h-4 w-48 bg-slate-200 rounded" /></td>
                    <td className="py-3 px-4 hidden md:table-cell"><div className="h-4 w-28 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4 hidden lg:table-cell"><div className="h-4 w-24 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4 hidden md:table-cell"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-5 w-20 bg-slate-100 rounded-full" /></td>
                    <td className="py-3 px-4 text-right"><div className="h-7 w-24 bg-slate-100 rounded-lg ml-auto" /></td>
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr><td colSpan={6} className="py-16 text-center text-slate-400">Заявок не найдено</td></tr>
              ) : (
                paginated.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900 truncate max-w-[220px]">{r.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {r.urgency === "urgent" && (
                          <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">СРОЧНО</span>
                        )}
                        <span className="text-xs text-slate-400">{timeAgo(r.createdAt)}</span>
                        <span className="text-xs text-slate-400">· {r.responseCount} откликов</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <p className="text-sm text-slate-700">{r.authorName}</p>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell text-sm text-slate-600">{r.categoryName}</td>
                    <td className="py-3 px-4 hidden md:table-cell text-sm text-slate-600">{r.city}</td>
                    <td className="py-3 px-4">
                      <select
                        value={r.status}
                        onChange={(e) => changeStatus(r.id, e.target.value)}
                        className={`text-xs font-medium px-2 py-0.5 rounded-full border-0 outline-none cursor-pointer ${STATUS_COLORS[r.status]}`}
                      >
                        {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/requests/${r.id}`} target="_blank"
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors" title="Открыть заявку">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button onClick={() => deleteRequest(r.id)}
                          className="p-1.5 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors" title="Удалить">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-400">Показано {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} из {filtered.length}</p>
            <div className="flex gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40">Назад</button>
              {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`px-3 py-1 text-xs rounded-lg border transition-colors ${page === i + 1 ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                  {i + 1}
                </button>
              ))}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40">Вперёд</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
