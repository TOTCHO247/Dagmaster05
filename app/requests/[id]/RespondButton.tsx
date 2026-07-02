"use client";

import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function RespondButton({ requestId }: { requestId: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ price: "", time: "", comment: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!form.price || !form.time) return;
    const user = (() => {
      try { return JSON.parse(localStorage.getItem("dagmaster_user") ?? "{}"); } catch { return {}; }
    })();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/requests/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          masterName: user?.name ?? "Мастер",
          price: form.price,
          arrivalTime: form.time,
          comment: form.comment,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Ошибка");
      setSuccess(true);
      setTimeout(() => { setOpen(false); setSuccess(false); }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button className="w-full mb-2" onClick={() => { setOpen(true); setError(null); setSuccess(false); setForm({ price: "", time: "", comment: "" }); }}>
        Откликнуться
      </Button>

      <Dialog open={open} onOpenChange={(v) => { if (!submitting) setOpen(v); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Откликнуться на заявку</DialogTitle>
          </DialogHeader>
          {success ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
              <p className="font-semibold text-slate-900">Отклик отправлен!</p>
              <p className="text-sm text-slate-500 mt-1">Клиент увидит ваше предложение</p>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-2">
                <Input label="Ваша цена (₽) *" type="number" placeholder="1500" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                <Input label="Когда приедете? *" placeholder="Сегодня после 15:00" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                <Textarea label="Комментарий" placeholder="Коротко о себе..." value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
                {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">{error}</p>}
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setOpen(false)} disabled={submitting}>Отмена</Button>
                <Button onClick={handleSubmit} disabled={!form.price || !form.time || submitting} className="gap-2">
                  {submitting ? <><Loader2 className="h-4 w-4 animate-spin" />Отправка...</> : "Отправить"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
