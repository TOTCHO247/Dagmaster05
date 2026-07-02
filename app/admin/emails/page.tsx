"use client";

import { useEffect, useState, useCallback } from "react";
import { Mail, RefreshCw, CheckCircle2, XCircle, Search } from "lucide-react";

type EmailLog = { id: string; type: string; recipient: string; sender: string; subject: string; status: string; errorMessage?: string; relatedEntityType?: string; relatedEntityId?: string; createdAt: string };

const TYPE_LABELS: Record<string, string> = {
  master_application_received: "Заявка мастера получена",
  admin_new_master: "Новый мастер (уведомление)",
  master_approved: "Мастер одобрен",
  master_rejected: "Мастер отклонён",
  customer_request_created: "Заявка клиента создана",
  admin_new_request: "Новая заявка (уведомление)",
  support_request: "Обращение в поддержку",
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 60) return `${min} мин назад`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} ч назад`;
  return `${Math.floor(hrs / 24)} дн назад`;
}

function toast(msg: string) {
  const el = document.createElement("div");
  el.className = "fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg bg-emerald-600 text-white";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export default function EmailsPage() {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/emails");
      const json = await res.json();
      setLogs(json.data ?? []);
    } catch {
      // mock will be returned
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = logs.filter((l) => {
    if (statusFilter && l.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return l.recipient.toLowerCase().includes(q) || l.subject.toLowerCase().includes(q);
    }
    return true;
  });

  const sent = logs.filter((l) => l.status === "sent").length;
  const failed = logs.filter((l) => l.status === "failed").length;

  return (
    <div className="p-6 max-w-[1100px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Email-уведомления</h2>
          <p className="text-sm text-slate-500 mt-0.5">Лог отправленных писем</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <RefreshCw className="w-4 h-4" />Обновить
          </button>
          <button
            onClick={async () => {
              try {
                await fetch("/api/mail/test");
                toast("Тестовое письмо отправлено");
              } catch {
                toast("Ошибка отправки");
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg"
          >
            <Mail className="w-4 h-4" />
            Тестовое письмо
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-2xl font-bold text-slate-900">{logs.length}</p>
          <p className="text-sm text-slate-500 mt-0.5">Всего писем</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-2xl font-bold text-emerald-600">{sent}</p>
          <p className="text-sm text-slate-500 mt-0.5">Доставлено</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-2xl font-bold text-red-500">{failed}</p>
          <p className="text-sm text-slate-500 mt-0.5">Ошибок</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по получателю или теме..."
            className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
          <option value="">Все</option>
          <option value="sent">Отправлены</option>
          <option value="failed">Ошибки</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Статус</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Получатель</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Тема</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Тип</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Дата</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="h-5 w-5 rounded-full bg-slate-200" /></td>
                    <td className="py-3 px-4"><div className="h-4 w-40 bg-slate-200 rounded" /></td>
                    <td className="py-3 px-4 hidden md:table-cell"><div className="h-4 w-60 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4 hidden lg:table-cell"><div className="h-4 w-32 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">Писем нет</td></tr>
              ) : (
                filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      {l.status === "sent"
                        ? <span title="Отправлено"><CheckCircle2 className="w-5 h-5 text-emerald-500" /></span>
                        : <span title={l.errorMessage ?? "Ошибка"}><XCircle className="w-5 h-5 text-red-400" /></span>}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm font-medium text-slate-700 truncate max-w-[180px]">{l.recipient}</p>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <p className="text-sm text-slate-600 truncate max-w-[280px]">{l.subject}</p>
                      {l.status === "failed" && l.errorMessage && (
                        <p className="text-xs text-red-500 mt-0.5 truncate">{l.errorMessage}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {TYPE_LABELS[l.type] ?? l.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400 whitespace-nowrap">{timeAgo(l.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
