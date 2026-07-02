"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Filter, CheckCircle2, Loader2 } from "lucide-react";
import { CityCombobox } from "@/components/ui/city-combobox";
import { RequestCard } from "@/components/cards/RequestCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ServiceRequest, City } from "@/types";

interface Props {
  initialRequests: ServiceRequest[];
}

export default function RequestsPage({ initialRequests }: Props) {
  const [requests, setRequests] = useState(initialRequests);
  const [selectedCity, setSelectedCity] = useState<City | "">("");
  const [onlyUrgent, setOnlyUrgent] = useState(false);
  const [respondModalOpen, setRespondModalOpen] = useState(false);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [respondForm, setRespondForm] = useState({ price: "", time: "", comment: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const filtered = requests.filter((r) => {
    if (selectedCity && r.city !== selectedCity) return false;
    if (onlyUrgent && r.urgency !== "urgent") return false;
    return true;
  });

  const handleRespond = (requestId: string) => {
    setActiveRequestId(requestId);
    setRespondForm({ price: "", time: "", comment: "" });
    setSubmitError(null);
    setSubmitSuccess(false);
    setRespondModalOpen(true);
  };

  const handleSubmitRespond = async () => {
    if (!activeRequestId || !respondForm.price || !respondForm.time) return;

    const user = (() => {
      try { return JSON.parse(localStorage.getItem("dagmaster_user") ?? "{}"); } catch { return {}; }
    })();
    const masterName = user?.name ?? "Мастер";

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/requests/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: activeRequestId,
          masterName,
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
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">Открытые заявки</h1>
          <p className="text-slate-500">Найдено {filtered.length} заявок</p>
        </div>
        <Link href="/create-request">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Новая заявка</span>
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm flex flex-wrap gap-3 items-center">
        <Filter className="h-4 w-4 text-slate-400 shrink-0" />
        <div className="w-56">
          <CityCombobox
            value={selectedCity}
            onChange={(v) => setSelectedCity(v as City | "")}
            placeholder="Все города"
          />
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyUrgent}
            onChange={(e) => setOnlyUrgent(e.target.checked)}
            className="rounded accent-red-500"
          />
          <span className="text-sm text-slate-700">Только срочные</span>
        </label>
      </div>

      <div className="space-y-4">
        {filtered.map((req) => (
          <RequestCard key={req.id} request={req} onRespond={handleRespond} showRespond />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-lg font-semibold text-slate-700">Заявки не найдены</p>
          <p className="text-slate-500 mt-1 text-sm">Попробуйте изменить фильтры</p>
        </div>
      )}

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
