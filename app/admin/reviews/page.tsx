"use client";

import { useEffect, useState, useCallback } from "react";
import { Star, RefreshCw, Trash2, CheckCircle2, EyeOff, XCircle, Search } from "lucide-react";

type Review = { id: string; masterId: string; masterName: string; authorName: string; rating: number; text: string; orderTitle: string; status: string; createdAt: string };

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  published: "bg-emerald-100 text-emerald-700",
  hidden: "bg-slate-200 text-slate-600",
  rejected: "bg-red-100 text-red-700",
};
const STATUS_LABELS: Record<string, string> = {
  pending: "На модерации",
  published: "Опубликован",
  hidden: "Скрыт",
  rejected: "Отклонён",
};

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg
    ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function timeAgo(iso: string) {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d === 0 ? "сегодня" : d === 1 ? "вчера" : `${d} дн назад`;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/reviews");
      const json = await res.json();
      setReviews(json.data ?? []);
    } catch {
      toast("Ошибка загрузки", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = reviews.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return r.authorName.toLowerCase().includes(q) || r.masterName.toLowerCase().includes(q) || r.text.toLowerCase().includes(q);
    }
    return true;
  });

  async function setStatus(id: string, status: string) {
    try {
      await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      toast(STATUS_LABELS[status] ? `Статус: ${STATUS_LABELS[status]}` : "Статус обновлён");
      setReviews((prev) => prev.map((r) => r.id === id ? { ...r, status } : r));
    } catch {
      toast("Ошибка", "error");
    }
  }

  async function deleteReview(id: string) {
    if (!confirm("Удалить отзыв?")) return;
    try {
      await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" });
      toast("Отзыв удалён");
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch {
      toast("Ошибка", "error");
    }
  }

  const countByStatus = (s: string) => reviews.filter((r) => r.status === s).length;

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Отзывы</h2>
          <p className="text-sm text-slate-500 mt-0.5">Модерация отзывов клиентов о мастерах</p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <RefreshCw className="w-4 h-4" />Обновить
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
        {[
          { key: "pending", label: "На модерации" },
          { key: "published", label: "Опубликованы" },
          { key: "hidden", label: "Скрытые" },
          { key: "rejected", label: "Отклонённые" },
          { key: "", label: "Все" },
        ].map((t) => (
          <button key={t.key} onClick={() => setStatusFilter(t.key)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              statusFilter === t.key ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-700"
            }`}>
            {t.label}
            <span className={`min-w-[18px] h-4.5 px-1 rounded-full text-[10px] font-bold ${statusFilter === t.key ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
              {t.key ? countByStatus(t.key) : reviews.length}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
        <Search className="w-4 h-4 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по автору, мастеру или тексту..."
          className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400" />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-4 w-32 bg-slate-200 rounded" />
                  <div className="h-3 w-48 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <Star className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">Отзывов нет</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold shrink-0">
                  {r.authorName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900 text-sm">{r.authorName}</p>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? "text-yellow-400 fill-current" : "text-slate-200"}`} />
                        ))}
                      </div>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[r.status]}`}>
                        {STATUS_LABELS[r.status]}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{timeAgo(r.createdAt)}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Мастер: <span className="font-medium">{r.masterName}</span> · {r.orderTitle}
                  </p>
                  <p className="text-sm text-slate-700 mt-2 leading-relaxed">{r.text}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
                {r.status !== "published" && (
                  <button onClick={() => setStatus(r.id, "published")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium rounded-lg hover:bg-emerald-100 transition-colors">
                    <CheckCircle2 className="w-3.5 h-3.5" />Опубликовать
                  </button>
                )}
                {r.status !== "hidden" && (
                  <button onClick={() => setStatus(r.id, "hidden")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium rounded-lg hover:bg-slate-100 transition-colors">
                    <EyeOff className="w-3.5 h-3.5" />Скрыть
                  </button>
                )}
                {r.status !== "rejected" && (
                  <button onClick={() => setStatus(r.id, "rejected")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-200 text-red-600 text-xs font-medium rounded-lg hover:bg-red-100 transition-colors">
                    <XCircle className="w-3.5 h-3.5" />Отклонить
                  </button>
                )}
                <button onClick={() => deleteReview(r.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-400 text-xs font-medium rounded-lg hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-colors ml-auto">
                  <Trash2 className="w-3.5 h-3.5" />Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
