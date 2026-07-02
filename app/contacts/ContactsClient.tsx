"use client";

import { useState } from "react";
import { Mail, MessageCircle, Phone, CheckCircle2, Loader2, MapPin, Info, HeadphonesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const ADMIN_WA = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ?? "79289892217";

export default function ContactsClient() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", topic: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.topic.trim() || !form.message.trim()) {
      setError("Заполните обязательные поля");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setSuccess(true);
    } catch {
      setError("Ошибка отправки. Попробуйте ещё раз или напишите напрямую на support@dagmaster05.ru");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">Контакты</h1>
        <p className="text-slate-500 text-sm leading-relaxed">
          Dagmaster05 — сервис для поиска мастеров и бытовых услуг в Дагестане. Мы всегда на связи.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <Info className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Общие вопросы</p>
              <p className="text-xs text-slate-500">Партнёрство, сотрудничество, пресса</p>
            </div>
          </div>
          <a
            href="mailto:info@dagmaster05.ru"
            className="flex items-center gap-2 text-emerald-600 font-semibold hover:underline"
          >
            <Mail className="h-4 w-4" />
            info@dagmaster05.ru
          </a>
        </div>

        {/* Support */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center">
              <HeadphonesIcon className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Поддержка</p>
              <p className="text-xs text-slate-500">Мастера, заказчики, жалобы, вопросы</p>
            </div>
          </div>
          <a
            href="mailto:support@dagmaster05.ru"
            className="flex items-center gap-2 text-emerald-600 font-semibold hover:underline"
          >
            <Mail className="h-4 w-4" />
            support@dagmaster05.ru
          </a>
        </div>

        {/* WhatsApp */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 bg-green-50 rounded-xl flex items-center justify-center">
              <MessageCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="font-bold text-slate-900">WhatsApp</p>
              <p className="text-xs text-slate-500">Быстрый ответ — обычно в течение часа</p>
            </div>
          </div>
          <a
            href={`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent("Здравствуйте! Хочу задать вопрос по Dagmaster05.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-green-600 font-semibold hover:underline"
          >
            <Phone className="h-4 w-4" />
            Написать в WhatsApp
          </a>
        </div>

        {/* Location */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center">
              <MapPin className="h-5 w-5 text-slate-600" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Расположение</p>
              <p className="text-xs text-slate-500">Работаем по всему Дагестану</p>
            </div>
          </div>
          <p className="text-slate-700 font-medium">Дербент, Республика Дагестан</p>
          <p className="text-slate-500 text-sm mt-1">Работаем ежедневно с 8:00 до 22:00</p>
        </div>
      </div>

      {/* Support Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-extrabold text-slate-900 text-lg mb-1">Написать нам</h2>
        <p className="text-slate-500 text-sm mb-6">Отвечаем в течение 24 часов. Ваше обращение попадёт к нам на <span className="text-emerald-600">support@dagmaster05.ru</span></p>

        {success ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
            <p className="font-bold text-slate-900 text-lg">Обращение отправлено!</p>
            <p className="text-slate-500 text-sm mt-2">Мы свяжемся с вами в ближайшее время.</p>
            <Button variant="outline" className="mt-6" onClick={() => { setSuccess(false); setForm({ name: "", phone: "", email: "", topic: "", message: "" }); }}>
              Отправить ещё одно
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Ваше имя *"
                placeholder="Магомед"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
              />
              <Input
                label="Телефон"
                type="tel"
                placeholder="+7 928 000-00-00"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Email (для ответа)"
                type="email"
                placeholder="your@email.com"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">Тема обращения *</label>
                <select
                  value={form.topic}
                  onChange={(e) => set("topic", e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500"
                >
                  <option value="">Выберите тему</option>
                  <option value="Вопрос по заявке">Вопрос по заявке</option>
                  <option value="Регистрация мастера">Регистрация мастера</option>
                  <option value="Технические проблемы">Технические проблемы</option>
                  <option value="Жалоба на мастера">Жалоба на мастера</option>
                  <option value="Жалоба на заказчика">Жалоба на заказчика</option>
                  <option value="Партнёрство">Партнёрство</option>
                  <option value="Другое">Другое</option>
                </select>
              </div>
            </div>
            <Textarea
              label="Сообщение *"
              placeholder="Опишите ваш вопрос или проблему..."
              rows={5}
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
            />
            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="w-full sm:w-auto gap-2" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" />Отправка...</> : "Отправить обращение"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
