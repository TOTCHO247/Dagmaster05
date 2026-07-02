"use client";

import { useEffect, useState, useCallback } from "react";
import {
  CheckCircle2, XCircle, Shield, Phone, MessageCircle, Search,
  Filter, RefreshCw, Eye, Trash2, ChevronDown, ChevronUp, MapPin,
  Briefcase, BadgeCheck, Clock, Star, ClipboardList,
} from "lucide-react";
import type { Master } from "@/types";

const TABS = [
  { key: "all", label: "Все" },
  { key: "pending_review", label: "На проверке" },
  { key: "approved", label: "Одобрены" },
  { key: "rejected", label: "Отклонены" },
  { key: "blocked", label: "Заблокированы" },
];

const STATUS_COLORS: Record<string, string> = {
  pending_review: "bg-amber-100 text-amber-700 border-amber-200",
  approved: "bg-emerald-100 text-emerald-700 border-emerald-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
  blocked: "bg-slate-200 text-slate-600 border-slate-300",
};
const STATUS_LABELS: Record<string, string> = {
  pending_review: "На проверке",
  approved: "Одобрен",
  rejected: "Отклонён",
  blocked: "Заблокирован",
};

const PLAN_LABELS: Record<string, string> = { free: "FREE", start: "START", pro: "PRO", top: "TOP" };
const PLAN_COLORS: Record<string, string> = {
  free: "bg-slate-100 text-slate-600",
  start: "bg-blue-100 text-blue-700",
  pro: "bg-purple-100 text-purple-700",
  top: "bg-yellow-100 text-yellow-700",
};

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg transition-all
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

export default function ApplicationsPage() {
  const [masters, setMasters] = useState<Master[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending_review");
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/masters");
      const json = await res.json();
      setMasters(json.data ?? []);
    } catch {
      toast("Ошибка загрузки данных", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filteredMasters = masters.filter((m) => {
    if (tab !== "all" && m.approvalStatus !== tab) return false;
    if (cityFilter && m.city !== cityFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.name.toLowerCase().includes(q) || m.phone.includes(q) || m.city.toLowerCase().includes(q);
    }
    return true;
  });

  const uniqueCities = [...new Set(masters.map((m) => m.city))].sort();

  const countByStatus = (s: string) => masters.filter((m) => s === "all" ? true : m.approvalStatus === s).length;

  async function action(masterId: string, act: string, successMsg: string) {
    setProcessing(masterId + act);
    try {
      const res = await fetch("/api/admin/masters", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: masterId, action: act }),
      });
      if (res.ok) {
        toast(successMsg);
        await fetchData();
      } else {
        toast("Ошибка выполнения действия", "error");
      }
    } catch {
      toast(successMsg + " (оффлайн-режим)");
      setMasters((prev) => prev.map((m) => {
        if (m.id !== masterId) return m;
        const statusMap: Record<string, string> = { approve: "approved", reject: "rejected", block: "blocked", restore: "approved" };
        return { ...m, approvalStatus: (statusMap[act] as Master["approvalStatus"]) ?? m.approvalStatus };
      }));
    } finally {
      setProcessing(null);
    }
  }

  async function deleteMaster(id: string) {
    if (!confirm("Удалить эту заявку? Действие необратимо.")) return;
    setProcessing(id + "delete");
    try {
      await fetch(`/api/admin/masters?id=${id}`, { method: "DELETE" });
      toast("Заявка удалена");
      setMasters((prev) => prev.filter((m) => m.id !== id));
    } catch {
      toast("Ошибка удаления", "error");
    } finally {
      setProcessing(null);
    }
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Заявки мастеров</h2>
          <p className="text-sm text-slate-500 mt-0.5">Проверяйте и одобряйте заявки мастеров перед публикацией</p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <RefreshCw className="w-4 h-4" />
          Обновить
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              tab === t.key ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t.label}
            <span className={`min-w-[20px] h-5 px-1 rounded-full text-[11px] font-bold flex items-center justify-center ${
              tab === t.key ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"
            }`}>
              {countByStatus(t.key)}
            </span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по имени, телефону, городу..."
            className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="text-sm text-slate-700 outline-none bg-transparent cursor-pointer"
          >
            <option value="">Все города</option>
            {uniqueCities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse flex gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 bg-slate-200 rounded" />
                <div className="h-3 w-60 bg-slate-100 rounded" />
              </div>
              <div className="h-8 w-24 bg-slate-100 rounded-lg" />
            </div>
          ))}
        </div>
      ) : filteredMasters.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <ClipboardList className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">Заявок не найдено</p>
          <p className="text-sm text-slate-400 mt-1">Попробуйте изменить фильтры</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMasters.map((m) => {
            const isExpanded = expanded === m.id;
            const isProcessing = processing?.startsWith(m.id);
            return (
              <div key={m.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Card header */}
                <div className="flex items-start gap-4 p-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center text-emerald-700 font-bold text-lg shrink-0">
                    {m.avatar ? <img src={m.avatar} alt="" className="w-12 h-12 rounded-full object-cover" /> : m.name.charAt(0)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                      <p className="font-semibold text-slate-900 text-sm">{m.name}</p>
                      {m.isVerified && <BadgeCheck className="w-4 h-4 text-emerald-500 shrink-0" />}
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${STATUS_COLORS[m.approvalStatus ?? "pending_review"]}`}>
                        {STATUS_LABELS[m.approvalStatus ?? "pending_review"]}
                      </span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${PLAN_COLORS[m.plan ?? "free"]}`}>
                        {PLAN_LABELS[m.plan ?? "free"]}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{m.city}</span>
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{m.phone}</span>
                      {m.whatsapp && <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{m.whatsapp}</span>}
                      <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{m.experience} лет опыта</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(m.createdAt)}</span>
                    </div>
                    {m.categories && m.categories.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {m.categories.slice(0, 4).map((c) => (
                          <span key={c} className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{c}</span>
                        ))}
                        {m.categories.length > 4 && <span className="text-[11px] text-slate-400">+{m.categories.length - 4}</span>}
                      </div>
                    )}
                  </div>

                  {/* Actions (desktop) */}
                  <div className="hidden md:flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    {m.approvalStatus === "pending_review" && (
                      <>
                        <button
                          onClick={() => action(m.id, "approve", `Мастер ${m.name} одобрен`)}
                          disabled={!!isProcessing}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Одобрить
                        </button>
                        <button
                          onClick={() => action(m.id, "reject", `Заявка мастера отклонена`)}
                          disabled={!!isProcessing}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-600 text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Отклонить
                        </button>
                      </>
                    )}
                    {m.approvalStatus === "approved" && (
                      <button
                        onClick={() => action(m.id, "block", `Мастер ${m.name} заблокирован`)}
                        disabled={!!isProcessing}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-red-50 text-slate-600 hover:text-red-600 text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Заблокировать
                      </button>
                    )}
                    {(m.approvalStatus === "rejected" || m.approvalStatus === "blocked") && (
                      <button
                        onClick={() => action(m.id, "approve", `Мастер восстановлен`)}
                        disabled={!!isProcessing}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-700 text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Восстановить
                      </button>
                    )}
                    {!m.isVerified && (
                      <button
                        onClick={() => action(m.id, "verify", `Мастер отмечен как проверенный`)}
                        disabled={!!isProcessing}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-blue-50 text-slate-600 hover:text-blue-700 text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                      >
                        <BadgeCheck className="w-3.5 h-3.5" />
                        Проверить
                      </button>
                    )}
                    <button
                      onClick={() => setExpanded(isExpanded ? null : m.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => deleteMaster(m.id)}
                      disabled={!!isProcessing}
                      className="p-1.5 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Mobile expand */}
                  <button
                    onClick={() => setExpanded(isExpanded ? null : m.id)}
                    className="md:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="border-t border-slate-100 px-4 py-4 bg-slate-50 space-y-4">
                    {/* About */}
                    {m.about && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">О себе</p>
                        <p className="text-sm text-slate-700">{m.about}</p>
                      </div>
                    )}

                    {/* Price */}
                    {m.priceFrom > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Прайс</p>
                        <p className="text-sm text-slate-700">от {m.priceFrom.toLocaleString("ru-RU")} ₽</p>
                        {m.priceDescription && <p className="text-xs text-slate-500 mt-0.5">{m.priceDescription}</p>}
                      </div>
                    )}

                    {/* Districts */}
                    {m.districts && m.districts.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Районы работы</p>
                        <div className="flex flex-wrap gap-1">
                          {m.districts.map((d) => <span key={d} className="text-xs bg-white border border-slate-200 px-2 py-0.5 rounded-full text-slate-600">{d}</span>)}
                        </div>
                      </div>
                    )}

                    {/* Services */}
                    {m.services && m.services.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Услуги</p>
                        <div className="space-y-1">
                          {m.services.map((s, i) => (
                            <div key={i} className="flex items-center justify-between text-sm bg-white border border-slate-100 rounded-lg px-3 py-1.5">
                              <span className="text-slate-700">{s.name}</span>
                              <span className="text-slate-500 text-xs">{s.priceFrom.toLocaleString("ru-RU")} ₽{s.unit ? ` / ${s.unit}` : ""}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Photos */}
                    {m.photos && m.photos.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Фото работ ({m.photos.length})</p>
                        <div className="flex gap-2 flex-wrap">
                          {m.photos.slice(0, 6).map((url, i) => (
                            <img key={i} src={url} alt="" className="w-20 h-20 rounded-lg object-cover border border-slate-200" />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Reviews */}
                    {m.reviews && m.reviews.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Отзывы ({m.reviews.length})</p>
                        {m.reviews.slice(0, 2).map((r) => (
                          <div key={r.id} className="bg-white border border-slate-100 rounded-lg px-3 py-2.5 mb-2">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-medium text-slate-700">{r.authorName}</span>
                              <span className="flex items-center gap-0.5 text-xs text-yellow-500">
                                <Star className="w-3 h-3 fill-current" />{r.rating}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">{r.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Mobile actions */}
                    <div className="md:hidden flex flex-wrap gap-2 pt-2">
                      {m.approvalStatus === "pending_review" && (
                        <>
                          <button onClick={() => action(m.id, "approve", `Мастер одобрен`)} disabled={!!isProcessing}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg disabled:opacity-50">
                            <CheckCircle2 className="w-4 h-4" />Одобрить
                          </button>
                          <button onClick={() => action(m.id, "reject", `Заявка отклонена`)} disabled={!!isProcessing}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-red-200 text-red-600 text-sm font-medium rounded-lg disabled:opacity-50">
                            <XCircle className="w-4 h-4" />Отклонить
                          </button>
                        </>
                      )}
                      {m.approvalStatus === "approved" && (
                        <button onClick={() => action(m.id, "block", `Мастер заблокирован`)} disabled={!!isProcessing}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-red-200 text-red-600 text-sm font-medium rounded-lg disabled:opacity-50">
                          <Shield className="w-4 h-4" />Заблокировать
                        </button>
                      )}
                      <button onClick={() => deleteMaster(m.id)} disabled={!!isProcessing}
                        className="px-3 py-2 text-slate-500 hover:text-red-500 border border-slate-200 rounded-lg text-sm">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Contact links */}
                    <div className="flex gap-2 pt-1">
                      {m.whatsapp && (
                        <a href={`https://wa.me/${m.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 text-green-700 text-xs font-medium rounded-lg hover:bg-green-100 transition-colors">
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                      )}
                      <a href={`tel:${m.phone}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium rounded-lg hover:bg-slate-100 transition-colors">
                        <Phone className="w-3.5 h-3.5" />
                        Позвонить
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Count */}
      {!loading && filteredMasters.length > 0 && (
        <p className="text-xs text-slate-400 text-center">Показано {filteredMasters.length} из {masters.length} заявок</p>
      )}
    </div>
  );
}
