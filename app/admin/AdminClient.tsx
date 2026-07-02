"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  Users, FileText, Shield, AlertTriangle, CheckCircle, XCircle,
  ArrowUp, Phone, Clock, Ban, MessageCircle, BarChart2, Settings,
  LogOut, Eye, ChevronRight, Search,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { timeAgo } from "@/lib/utils";
import type { Master, ServiceRequest, ApprovalStatus } from "@/types";

interface Props {
  allMasters: Master[];
  requests: ServiceRequest[];
}

const STATUS_LABEL: Record<ApprovalStatus, { label: string; cls: string }> = {
  pending_review: { label: "На проверке", cls: "bg-amber-100 text-amber-700" },
  approved:       { label: "Одобрен",     cls: "bg-emerald-100 text-emerald-700" },
  rejected:       { label: "Отклонён",    cls: "bg-red-100 text-red-700" },
  blocked:        { label: "Заблокирован", cls: "bg-slate-200 text-slate-600" },
};

export default function AdminClient({ allMasters, requests }: Props) {
  const [masters, setMasters] = useState(allMasters);
  const [busy, setBusy] = useState<string | null>(null);
  const [masterSearch, setMasterSearch] = useState("");
  const [requestSearch, setRequestSearch] = useState("");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const approved = masters.filter((m) => (m.approvalStatus ?? "approved") === "approved");
  const pending  = masters.filter((m) => m.approvalStatus === "pending_review");
  const rejected = masters.filter((m) => m.approvalStatus === "rejected" || m.approvalStatus === "blocked");

  const patchMaster = useCallback(async (
    masterId: string,
    update: {
      approvalStatus?: ApprovalStatus;
      phoneVerified?: boolean;
      isVerified?: boolean;
      plan?: "free" | "start" | "pro" | "top";
    }
  ) => {
    setBusy(masterId);
    try {
      const res = await fetch("/api/admin/master-status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterId, ...update }),
      });
      if (!res.ok) throw new Error("err");
      setMasters((prev) => prev.map((m) => m.id === masterId ? { ...m, ...update } : m));
      showToast("Готово!");
    } catch {
      showToast("Ошибка. Попробуйте ещё раз.", false);
    } finally {
      setBusy(null);
    }
  }, []);

  const logout = () => {
    sessionStorage.removeItem("dagmaster_admin_auth");
    window.location.reload();
  };

  const stats = [
    { label: "Всего мастеров",   value: masters.length,                                     icon: Users,    color: "bg-blue-50 text-blue-600" },
    { label: "На проверке",      value: pending.length,                                     icon: Clock,    color: "bg-amber-50 text-amber-600" },
    { label: "Заявок клиентов",  value: requests.length,                                    icon: FileText, color: "bg-purple-50 text-purple-600" },
    { label: "Проверенных",      value: approved.filter((m) => m.isVerified).length,        icon: Shield,   color: "bg-emerald-50 text-emerald-600" },
  ];

  const filteredApproved = approved.filter((m) =>
    !masterSearch || m.name.toLowerCase().includes(masterSearch.toLowerCase()) || m.city.toLowerCase().includes(masterSearch.toLowerCase())
  );
  const filteredRequests = requests.filter((r) =>
    !requestSearch || r.title.toLowerCase().includes(requestSearch.toLowerCase()) || r.city.toLowerCase().includes(requestSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg transition-all ${
          toast.ok ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
        }`}>
          {toast.msg}
        </div>
      )}

      {/* Admin Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <Settings className="h-4 w-4 text-white" />
            </div>
            <span className="font-extrabold text-slate-900">Панель администратора</span>
            <Badge variant="destructive" className="text-xs hidden sm:flex">Только для администраторов</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank">
              <Button size="sm" variant="ghost" className="gap-1.5 text-xs">
                <Eye className="h-3.5 w-3.5" /> Сайт
              </Button>
            </Link>
            <Button size="sm" variant="ghost" className="gap-1.5 text-xs text-red-500 hover:text-red-700" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" /> Выйти
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-black text-slate-900">{value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        <Tabs defaultValue={pending.length > 0 ? "applications" : "masters"}>
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            <TabsTrigger value="applications" className="gap-1.5">
              Заявки мастеров
              {pending.length > 0 && (
                <span className="h-5 min-w-5 px-1 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center">
                  {pending.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="masters">Мастера ({approved.length})</TabsTrigger>
            <TabsTrigger value="requests">Заявки клиентов ({requests.length})</TabsTrigger>
            <TabsTrigger value="stats">Статистика</TabsTrigger>
            <TabsTrigger value="complaints">Жалобы</TabsTrigger>
          </TabsList>

          {/* ─── APPLICATIONS ─── */}
          <TabsContent value="applications">
            {pending.length === 0 && rejected.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <CheckCircle className="h-12 w-12 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-700 font-semibold">Новых заявок нет</p>
                <p className="text-slate-500 text-sm mt-1">Здесь появятся заявки от мастеров</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pending.length > 0 && (
                  <h2 className="font-bold text-slate-900 text-sm uppercase tracking-wide text-slate-500">
                    На проверке ({pending.length})
                  </h2>
                )}
                {[...pending, ...rejected].map((master) => (
                  <ApplicationCard
                    key={master.id}
                    master={master}
                    busy={busy === master.id}
                    onApprove={() => patchMaster(master.id, { approvalStatus: "approved", isVerified: true })}
                    onReject={() => patchMaster(master.id, { approvalStatus: "rejected" })}
                    onBlock={() => patchMaster(master.id, { approvalStatus: "blocked" })}
                    onPhoneVerified={() => patchMaster(master.id, { phoneVerified: true })}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* ─── MASTERS TABLE ─── */}
          <TabsContent value="masters">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3 flex-wrap">
                <h2 className="font-bold text-slate-900 flex-1">Одобренные мастера ({approved.length})</h2>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 min-w-48">
                  <Search className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={masterSearch}
                    onChange={(e) => setMasterSearch(e.target.value)}
                    placeholder="Поиск по имени, городу..."
                    className="text-sm outline-none bg-transparent flex-1 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Мастер</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Город</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden sm:table-cell">Тариф</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Телефон</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Статус</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApproved.map((master) => (
                      <tr key={master.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={master.avatar} />
                              <AvatarFallback className="text-xs">{master.name[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-slate-900">{master.name}</p>
                              <p className="text-xs text-slate-400">{master.profession || "—"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 hidden md:table-cell">{master.city}</td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <Badge
                            variant={master.plan === "top" ? "gold" : master.plan === "pro" ? "pro" : "secondary"}
                            className="text-xs"
                          >
                            {master.plan.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className="text-slate-600 text-xs">{master.phone || "—"}</span>
                        </td>
                        <td className="px-4 py-3">
                          {master.isVerified
                            ? <Badge variant="verified" className="text-xs gap-1"><CheckCircle className="h-3 w-3" /> Проверен</Badge>
                            : <Badge variant="secondary" className="text-xs">Активен</Badge>
                          }
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            <Link href={`/masters/${master.id}`} target="_blank">
                              <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-slate-500">
                                <Eye className="h-3 w-3" />
                              </Button>
                            </Link>
                            {master.plan !== "top" && (
                              <Button
                                size="sm" variant="outline" className="h-7 text-xs gap-1"
                                disabled={busy === master.id}
                                onClick={() => patchMaster(master.id, { plan: "top" })}
                              >
                                <ArrowUp className="h-3 w-3" /> В топ
                              </Button>
                            )}
                            {!master.isVerified && (
                              <Button
                                size="sm" variant="outline" className="h-7 text-xs gap-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                disabled={busy === master.id}
                                onClick={() => patchMaster(master.id, { isVerified: true })}
                              >
                                <Shield className="h-3 w-3" /> Верифицировать
                              </Button>
                            )}
                            <Button
                              size="sm" variant="ghost" className="h-7 text-xs text-red-500 hover:text-red-700 hover:bg-red-50"
                              disabled={busy === master.id}
                              onClick={() => { if (confirm(`Заблокировать ${master.name}?`)) patchMaster(master.id, { approvalStatus: "blocked" }); }}
                            >
                              <Ban className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredApproved.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-400 text-sm">Ничего не найдено</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* ─── CLIENT REQUESTS ─── */}
          <TabsContent value="requests">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3 flex-wrap">
                <h2 className="font-bold text-slate-900 flex-1">Заявки клиентов ({requests.length})</h2>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 min-w-48">
                  <Search className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={requestSearch}
                    onChange={(e) => setRequestSearch(e.target.value)}
                    placeholder="Поиск по заявке, городу..."
                    className="text-sm outline-none bg-transparent flex-1 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Задача</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Заказчик</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden sm:table-cell">Город</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Срочность</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Откликов</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Просмотр</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((req) => (
                      <tr key={req.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900 line-clamp-1">{req.title}</p>
                          <p className="text-xs text-slate-400">{timeAgo(req.createdAt)}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-600 hidden md:table-cell text-sm">{req.authorName}</td>
                        <td className="px-4 py-3 text-slate-600 hidden sm:table-cell">{req.city}</td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          {req.urgency === "urgent"
                            ? <Badge variant="urgent" className="text-xs">СРОЧНО</Badge>
                            : <Badge variant="secondary" className="text-xs">Обычная</Badge>
                          }
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{req.responseCount}</td>
                        <td className="px-4 py-3 text-right">
                          <Link href={`/requests/${req.id}`} target="_blank">
                            <Button size="sm" variant="ghost" className="h-7 text-xs gap-1">
                              <ChevronRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                    {filteredRequests.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-400 text-sm">Заявок нет</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* ─── STATISTICS ─── */}
          <TabsContent value="stats">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: "Всего мастеров в системе",     value: masters.length, icon: Users,    color: "bg-blue-50 text-blue-600" },
                { label: "Одобрено мастеров",             value: approved.length, icon: CheckCircle, color: "bg-emerald-50 text-emerald-600" },
                { label: "На проверке",                   value: pending.length,  icon: Clock,    color: "bg-amber-50 text-amber-600" },
                { label: "Отклонено / заблокировано",     value: rejected.length, icon: XCircle,  color: "bg-red-50 text-red-600" },
                { label: "Верифицированных мастеров",     value: approved.filter((m) => m.isVerified).length, icon: Shield, color: "bg-purple-50 text-purple-600" },
                { label: "Всего заявок клиентов",         value: requests.length, icon: FileText, color: "bg-sky-50 text-sky-600" },
                { label: "Срочных заявок",                value: requests.filter((r) => r.urgency === "urgent").length, icon: AlertTriangle, color: "bg-orange-50 text-orange-600" },
                { label: "Всего откликов",                value: requests.reduce((s, r) => s + r.responseCount, 0), icon: MessageCircle, color: "bg-teal-50 text-teal-600" },
                { label: "Мастеров PRO и выше",           value: approved.filter((m) => m.plan === "pro" || m.plan === "top").length, icon: BarChart2, color: "bg-violet-50 text-violet-600" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-900">{value}</p>
                    <p className="text-xs text-slate-500">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* City breakdown */}
            <div className="mt-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4">Мастера по городам</h3>
              <div className="space-y-2">
                {Object.entries(
                  approved.reduce((acc, m) => {
                    acc[m.city] = (acc[m.city] ?? 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)
                )
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 10)
                  .map(([city, count]) => (
                    <div key={city} className="flex items-center gap-3">
                      <span className="text-sm text-slate-600 w-32 shrink-0">{city}</span>
                      <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full bg-emerald-500"
                          style={{ width: `${(count / approved.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-slate-700 w-8 text-right">{count}</span>
                    </div>
                  ))}
              </div>
            </div>
          </TabsContent>

          {/* ─── COMPLAINTS ─── */}
          <TabsContent value="complaints">
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <AlertTriangle className="h-12 w-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-700 font-semibold">Жалоб нет</p>
              <p className="text-slate-500 text-sm mt-1">Жалобы пользователей появятся здесь</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

/* ─── Application Card ─── */
function ApplicationCard({
  master, busy, onApprove, onReject, onBlock, onPhoneVerified,
}: {
  master: Master;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
  onBlock: () => void;
  onPhoneVerified: () => void;
}) {
  const status = STATUS_LABEL[master.approvalStatus ?? "pending_review"];

  const waMsg = encodeURIComponent(
    `Здравствуйте, ${master.name}! Ваша заявка на Мастер 05 получена. Уточним детали.`
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={master.avatar} />
            <AvatarFallback className="text-lg font-bold">{master.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-bold text-slate-900">{master.name}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.cls}`}>
                {status.label}
              </span>
              {master.whatsappClicked && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">WA кликнул</span>
              )}
            </div>
            <p className="text-sm text-slate-500">{master.city} · {timeAgo(master.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {master.approvalStatus !== "approved" && (
            <Button size="sm" className="h-8 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700" disabled={busy} onClick={onApprove}>
              <CheckCircle className="h-3.5 w-3.5" /> Одобрить
            </Button>
          )}
          {master.approvalStatus === "approved" && (
            <Badge variant="verified" className="text-xs gap-1"><CheckCircle className="h-3 w-3" /> Одобрен</Badge>
          )}
          {master.approvalStatus !== "rejected" && master.approvalStatus !== "approved" && (
            <Button size="sm" variant="outline" className="h-8 text-xs gap-1 border-red-200 text-red-600 hover:bg-red-50" disabled={busy} onClick={onReject}>
              <XCircle className="h-3.5 w-3.5" /> Отклонить
            </Button>
          )}
          {master.approvalStatus !== "blocked" && (
            <Button size="sm" variant="ghost" className="h-8 text-xs gap-1 text-slate-500 hover:text-red-600 hover:bg-red-50" disabled={busy} onClick={onBlock}>
              <Ban className="h-3.5 w-3.5" /> Бан
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <Detail label="Телефон" value={master.phone} />
        <Detail label="WhatsApp" value={master.whatsapp || "—"} />
        <Detail label="Опыт" value={master.experience ? `${master.experience} лет` : "—"} />
        <Detail label="Цена от" value={master.priceFrom > 0 ? `${master.priceFrom} ₽` : "—"} />
        {master.categories.length > 0 && (
          <div className="sm:col-span-2">
            <Detail label="Категории" value={master.categories.join(", ")} />
          </div>
        )}
        {master.districts.length > 0 && (
          <div className="sm:col-span-2">
            <Detail label="Районы" value={master.districts.join(", ")} />
          </div>
        )}
        {master.priceDescription && (
          <div className="sm:col-span-2">
            <Detail label="Прайс" value={master.priceDescription} />
          </div>
        )}
        {master.about && (
          <div className="sm:col-span-2">
            <p className="text-xs text-slate-400 font-medium mb-0.5">О себе</p>
            <p className="text-slate-600 text-sm leading-relaxed">{master.about}</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 flex-wrap">
        {!master.phoneVerified && (
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" disabled={busy} onClick={onPhoneVerified}>
            <Phone className="h-3 w-3" /> Тел. подтверждён
          </Button>
        )}
        {master.whatsapp && (
          <a
            href={`https://wa.me/${master.whatsapp.replace(/\D/g, "")}?text=${waMsg}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-green-200 text-green-700 hover:bg-green-50">
              <MessageCircle className="h-3 w-3" /> WhatsApp мастеру
            </Button>
          </a>
        )}
        <Link href={`/masters/${master.id}`} target="_blank">
          <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-slate-500">
            <Eye className="h-3 w-3" /> Профиль
          </Button>
        </Link>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs text-slate-400 font-medium">{label}: </span>
      <span className="text-slate-700">{value}</span>
    </div>
  );
}
