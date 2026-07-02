"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertTriangle, RefreshCw, MessageCircle, Phone, CheckCircle2, XCircle, Clock, Search, ChevronDown, ChevronUp } from "lucide-react";

type Complaint = { id: string; type: string; targetId?: string; targetName?: string; targetType: string; authorName: string; authorPhone?: string; description: string; status: string; adminComment?: string; createdAt: string };

const TYPE_LABELS: Record<string, string> = {
  master: "Жалоба на мастера", client: "Жалоба на клиента", fraud: "Мошенничество",
  wrong_data: "Неверные данные", rudeness: "Грубость", bad_work: "Некачественная работа", other: "Другое",
};
const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-100 text-blue-700",
  reviewing: "bg-amber-100 text-amber-700",
  resolved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-slate-200 text-slate-600",
};
const STATUS_LABELS: Record<string, string> = {
  new: "Новая", reviewing: "На рассмотрении", resolved: "Решена", rejected: "Отклонена",
};

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function timeAgo(iso: string) {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d === 0 ? "сегодня" : d === 1 ? "вчера" : `${d} дн назад`;
}

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("new");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [comment, setComment] = useState<Record<string, string>>({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/complaints");
      const json = await res.json();
      setComplaints(json.data ?? []);
    } catch {
      toast("Ошибка загрузки", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = complaints.filter((c) => {
    if (statusFilter && c.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return c.authorName.toLowerCase().includes(q) || (c.targetName ?? "").toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    }
    return true;
  });

  const countByStatus = (s: string) => complaints.filter((c) => c.status === s).length;

  async function setStatus(id: string, status: string) {
    const adminComment = comment[id] ?? undefined;
    try {
      await fetch("/api/admin/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, adminComment }),
      });
      toast(`Статус: ${STATUS_LABELS[status]}`);
      setComplaints((prev) => prev.map((c) => c.id === id ? { ...c, status, adminComment } : c));
    } catch {
      toast("Ошибка", "error");
    }
  }

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Жалобы</h2>
          <p className="text-sm text-slate-500 mt-0.5">Обращения и жалобы от пользователей сервиса</p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <RefreshCw className="w-4 h-4" />Обновить
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
        {[
          { key: "new", label: "Новые" },
          { key: "reviewing", label: "На рассмотрении" },
          { key: "resolved", label: "Решённые" },
          { key: "rejected", label: "Отклонённые" },
          { key: "", label: "Все" },
        ].map((t) => (
          <button key={t.key} onClick={() => setStatusFilter(t.key)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${statusFilter === t.key ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-700"}`}>
            {t.label}
            <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${statusFilter === t.key ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
              {t.key ? countByStatus(t.key) : complaints.length}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
        <Search className="w-4 h-4 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по заявителю или описанию..."
          className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400" />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse space-y-3">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-200" />
                <div className="flex-1 space-y-2"><div className="h-4 w-40 bg-slate-200 rounded" /><div className="h-3 w-60 bg-slate-100 rounded" /></div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <AlertTriangle className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">Жалоб не найдено</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const isExpanded = expanded === c.id;
            return (
              <div key={c.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5 text-orange-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 flex-wrap">
                        <p className="font-semibold text-slate-900 text-sm">{TYPE_LABELS[c.type] ?? c.type}</p>
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[c.status]}`}>
                          {STATUS_LABELS[c.status]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        От: <span className="font-medium">{c.authorName}</span>
                        {c.targetName && <> · На: <span className="font-medium">{c.targetName}</span></>}
                        {" · "}{timeAgo(c.createdAt)}
                      </p>
                      <p className="text-sm text-slate-700 mt-2 line-clamp-2">{c.description}</p>
                    </div>
                    <button onClick={() => setExpanded(isExpanded ? null : c.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 shrink-0">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Quick actions */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {c.status === "new" && (
                      <button onClick={() => setStatus(c.id, "reviewing")}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium rounded-lg hover:bg-amber-100 transition-colors">
                        <Clock className="w-3.5 h-3.5" />Взять в работу
                      </button>
                    )}
                    {c.status !== "resolved" && (
                      <button onClick={() => setStatus(c.id, "resolved")}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium rounded-lg hover:bg-emerald-100 transition-colors">
                        <CheckCircle2 className="w-3.5 h-3.5" />Решена
                      </button>
                    )}
                    {c.status !== "rejected" && (
                      <button onClick={() => setStatus(c.id, "rejected")}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium rounded-lg hover:bg-slate-100 transition-colors">
                        <XCircle className="w-3.5 h-3.5" />Отклонить
                      </button>
                    )}
                    {c.authorPhone && (
                      <a href={`tel:${c.authorPhone}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium rounded-lg hover:bg-slate-100 transition-colors ml-auto">
                        <Phone className="w-3.5 h-3.5" />Позвонить
                      </a>
                    )}
                  </div>
                </div>

                {/* Expanded */}
                {isExpanded && (
                  <div className="border-t border-slate-100 px-4 py-4 bg-slate-50 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Описание жалобы</p>
                      <p className="text-sm text-slate-700">{c.description}</p>
                    </div>
                    {c.adminComment && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Комментарий администратора</p>
                        <p className="text-sm text-slate-700">{c.adminComment}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Добавить комментарий</p>
                      <div className="flex gap-2">
                        <textarea
                          value={comment[c.id] ?? ""}
                          onChange={(e) => setComment((prev) => ({ ...prev, [c.id]: e.target.value }))}
                          placeholder="Внутренний комментарий..."
                          rows={2}
                          className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 resize-none bg-white"
                        />
                        <button onClick={() => setStatus(c.id, c.status)}
                          className="px-3 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 self-end">
                          Сохранить
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
