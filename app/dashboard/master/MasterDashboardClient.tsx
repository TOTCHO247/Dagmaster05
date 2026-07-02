"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Eye, MessageSquare, CheckCircle, Star, Zap, Plus, ChevronRight,
  Loader2, CheckCircle2,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RequestCard } from "@/components/cards/RequestCard";
import type { ServiceRequest } from "@/types";

interface Props {
  allRequests: ServiceRequest[];
}

export default function MasterDashboardClient({ allRequests }: Props) {
  const [user, setUser] = useState<{ email: string; name: string; role: string } | null>(null);
  const [respondModalOpen, setRespondModalOpen] = useState(false);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [respondForm, setRespondForm] = useState({ price: "", time: "", comment: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [requests, setRequests] = useState(allRequests);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("dagmaster_user");
      if (stored) setUser(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  const displayName = user?.name ?? "Мастер";
  const initials = displayName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "МС";

  const stats = [
    { label: "Просмотры профиля", value: "—", icon: Eye, color: "text-blue-600 bg-blue-50" },
    { label: "Отклики отправлены", value: "—", icon: MessageSquare, color: "text-purple-600 bg-purple-50" },
    { label: "Заказы выполнено", value: "0", icon: CheckCircle, color: "text-emerald-600 bg-emerald-50" },
    { label: "Рейтинг", value: "—", icon: Star, color: "text-amber-600 bg-amber-50" },
  ];

  const handleRespond = (requestId: string) => {
    setActiveRequestId(requestId);
    setRespondForm({ price: "", time: "", comment: "" });
    setSubmitError(null);
    setSubmitSuccess(false);
    setRespondModalOpen(true);
  };

  const handleSubmitRespond = async () => {
    if (!activeRequestId || !respondForm.price || !respondForm.time) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/requests/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: activeRequestId,
          masterName: displayName,
          price: respondForm.price,
          arrivalTime: respondForm.time,
          comment: respondForm.comment,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Ошибка");
      setSubmitSuccess(true);
      setRequests((prev) =>
        prev.map((r) =>
          r.id === activeRequestId ? { ...r, responseCount: r.responseCount + 1 } : r
        )
      );
      setTimeout(() => {
        setRespondModalOpen(false);
        setSubmitSuccess(false);
      }, 1800);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Ошибка. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    if (submitting) return;
    setRespondModalOpen(false);
    setSubmitSuccess(false);
    setSubmitError(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 shadow-sm">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="relative">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg font-bold bg-emerald-100 text-emerald-700">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-green-500 border-2 border-white" />
          </div>

          <div className="flex-1">
            <h1 className="text-xl font-extrabold text-slate-900">{displayName}</h1>
            <p className="text-slate-500 text-sm">{user?.email ?? "Мастер"}</p>
            <p className="text-xs text-slate-400 mt-1">Личный кабинет мастера</p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Link href="/pricing">
              <Button size="sm" className="gap-2">
                <Zap className="h-3.5 w-3.5" />
                Поднять анкету
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="sm" variant="outline" className="gap-2">
                <Plus className="h-3.5 w-3.5" />
                Купить отклики
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
          Тариф: <strong>Базовый</strong> · Для продвижения анкеты выберите тарифный план
        </div>
      </div>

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

      <Tabs defaultValue="requests">
        <TabsList className="mb-6 flex-wrap h-auto gap-1">
          <TabsTrigger value="requests">Доступные заявки</TabsTrigger>
          <TabsTrigger value="myorders">Мои заказы</TabsTrigger>
          <TabsTrigger value="profile">Мой профиль</TabsTrigger>
          <TabsTrigger value="reviews">Отзывы</TabsTrigger>
        </TabsList>

        <TabsContent value="requests">
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              Откликнитесь на заявки — клиент выберет лучшее предложение
            </p>
            {requests.slice(0, 8).map((req) => (
              <RequestCard key={req.id} request={req} showRespond onRespond={handleRespond} />
            ))}
            {requests.length === 0 && (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                <p className="text-slate-500">Новых заявок пока нет</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="myorders">
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <CheckCircle className="h-12 w-12 text-emerald-200 mx-auto mb-3" />
            <p className="text-slate-700 font-semibold">Здесь будут ваши заказы</p>
            <p className="text-slate-500 text-sm mt-1">Когда клиент выберет вас — заказ появится здесь</p>
          </div>
        </TabsContent>

        <TabsContent value="profile">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-900">Ваш профиль</h2>
              <Link href="/register/master">
                <Button variant="outline" size="sm" className="gap-1">
                  Обновить анкету
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="space-y-3 text-sm">
              {[
                { label: "Имя", value: displayName },
                { label: "E-mail", value: user?.email ?? "—" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                  <span className="text-slate-400 w-28 shrink-0">{label}</span>
                  <span className="text-slate-800 font-medium">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
              Чтобы обновить профиль (телефон, фото, услуги) — заполните анкету заново.
              После проверки администратором профиль будет обновлён.
            </div>
            <Link href="/register/master">
              <Button className="mt-4 w-full sm:w-auto">Редактировать профиль</Button>
            </Link>
          </div>
        </TabsContent>

        <TabsContent value="reviews">
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <Star className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-700 font-semibold">Отзывы появятся здесь</p>
            <p className="text-slate-500 text-sm mt-1">Выполните первые заказы — клиенты оставят отзывы</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Respond modal */}
      <Dialog open={respondModalOpen} onOpenChange={closeModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Откликнуться на заявку</DialogTitle>
          </DialogHeader>
          {submitSuccess ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
              <p className="font-semibold text-slate-900">Отклик отправлен!</p>
              <p className="text-sm text-slate-500 mt-1">Клиент получит уведомление и свяжется с вами</p>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-2">
                <Input
                  label="Ваша цена (₽) *"
                  type="number"
                  placeholder="Например: 1500"
                  value={respondForm.price}
                  onChange={(e) => setRespondForm({ ...respondForm, price: e.target.value })}
                />
                <Input
                  label="Когда сможете приехать? *"
                  placeholder="Например: сегодня после 15:00"
                  value={respondForm.time}
                  onChange={(e) => setRespondForm({ ...respondForm, time: e.target.value })}
                />
                <Textarea
                  label="Комментарий (необязательно)"
                  placeholder="Расскажите коротко о себе или уточните детали..."
                  value={respondForm.comment}
                  onChange={(e) => setRespondForm({ ...respondForm, comment: e.target.value })}
                />
                {submitError && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                    {submitError}
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={closeModal} disabled={submitting}>Отмена</Button>
                <Button
                  onClick={handleSubmitRespond}
                  disabled={!respondForm.price || !respondForm.time || submitting}
                  className="gap-2"
                >
                  {submitting ? <><Loader2 className="h-4 w-4 animate-spin" />Отправка...</> : "Отправить отклик"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
