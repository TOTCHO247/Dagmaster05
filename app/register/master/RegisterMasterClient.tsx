"use client";

import { useState } from "react";
import { MessageCircle, CheckCircle2, ChevronRight, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { Category } from "@/types";
import { CityCombobox } from "@/components/ui/city-combobox";

interface Props {
  categories: Category[];
}

interface FormData {
  name: string;
  email: string;
  password: string;
  phone: string;
  whatsapp: string;
  city: string;
  categoryIds: string[];
  experience: string;
  about: string;
  priceFrom: string;
  priceDescription: string;
  districts: string;
  photoUrls: string;
  agreement: boolean;
}

const EMPTY: FormData = {
  name: "", email: "", password: "", phone: "", whatsapp: "", city: "",
  categoryIds: [], experience: "", about: "",
  priceFrom: "", priceDescription: "", districts: "",
  photoUrls: "", agreement: false,
};

export default function RegisterMasterClient({ categories }: Props) {
  const [form, setForm] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [loading, setLoading] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);

  const set = <K extends keyof FormData>(key: K, val: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const toggleCategory = (id: string) => {
    set("categoryIds", form.categoryIds.includes(id)
      ? form.categoryIds.filter((c) => c !== id)
      : [...form.categoryIds, id]);
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.name.trim()) e.name = "Введите ваше имя";
    if (!form.email.trim()) e.email = "Введите e-mail";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Некорректный e-mail";
    if (!form.password) e.password = "Введите пароль";
    else if (form.password.length < 6) e.password = "Пароль должен быть не менее 6 символов";
    if (!form.phone.trim()) e.phone = "Введите номер телефона";
    if (!form.city) e.city = "Выберите город";
    if (form.categoryIds.length === 0) e.categoryIds = "Выберите хотя бы одну категорию";
    if (!form.about.trim() || form.about.trim().length < 30)
      e.about = "Опишите себя подробнее (минимум 30 символов)";
    if (!form.agreement) e.agreement = "Необходимо согласие";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError(null);
    try {
      const photoUrls = form.photoUrls
        .split("\n")
        .map((u) => u.trim())
        .filter(Boolean);

      const res = await fetch("/api/masters/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email.trim() || undefined,
          password: form.password || undefined,
          phone: form.phone,
          whatsapp: form.whatsapp || form.phone,
          city: form.city,
          categoryIds: form.categoryIds,
          categoryNames: categories
            .filter((c) => form.categoryIds.includes(c.id))
            .map((c) => c.name),
          experience: Number(form.experience) || 0,
          about: form.about,
          priceFrom: Number(form.priceFrom) || 0,
          priceDescription: form.priceDescription,
          districts: form.districts,
          photoUrls,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Ошибка");
      setSubmittedId(data.id);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const buildWhatsAppMessage = (id: string) => {
    const cats = form.categoryIds
      .map((cid) => categories.find((c) => c.id === cid)?.name)
      .filter(Boolean)
      .join(", ");
    const lines = [
      "Здравствуйте! Я зарегистрировался(ась) как мастер на Dagmaster05.",
      "",
      `Имя: ${form.name}`,
      `Телефон: ${form.phone}`,
      form.whatsapp ? `WhatsApp: ${form.whatsapp}` : null,
      `Город: ${form.city}`,
      `Категории: ${cats}`,
      form.experience ? `Опыт: ${form.experience} лет` : null,
      form.districts ? `Районы: ${form.districts}` : null,
      form.priceDescription ? `Цены: ${form.priceDescription}` : null,
      "",
      `ID заявки: #${id}`,
      "",
      "Прошу рассмотреть мою заявку.",
    ].filter((l): l is string => l !== null);
    return encodeURIComponent(lines.join("\n"));
  };

  const adminWa = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ?? "79289892217";

  if (submittedId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center">
          <div className="h-20 w-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-3">Заявка отправлена!</h1>
          <p className="text-slate-600 mb-2">
            Ваша анкета сохранена и будет проверена администратором в течение 24 часов.
          </p>
          <p className="text-sm text-slate-400 mb-8">
            ID заявки:{" "}
            <span className="font-mono font-semibold text-slate-600">
              #{submittedId.slice(0, 8)}
            </span>
          </p>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-6">
            <p className="text-sm text-slate-600 mb-4">
              Чтобы ускорить проверку и уточнить детали, напишите нам в WhatsApp — мы ответим быстро.
            </p>
            <a
              href={`https://wa.me/${adminWa}?text=${buildWhatsAppMessage(submittedId)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="whatsapp" size="lg" className="w-full gap-2">
                <MessageCircle className="h-5 w-5" />
                Написать администратору
              </Button>
            </a>
          </div>

          <Link href="/">
            <Button variant="outline">На главную</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6">
        <Link href="/" className="hover:text-emerald-600">Главная</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-slate-700">Стать мастером</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Стать мастером на Dagmaster05</h1>
        <p className="text-slate-500 mt-2">
          Заполните анкету — мы проверим её и добавим вас в каталог в течение 24 часов.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">

        {/* Личные данные */}
        <Section title="Личные данные">
          <Field label="Ваше имя *" error={errors.name}>
            <input
              type="text"
              placeholder="Магомед Алиев"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputCls(errors.name)}
            />
          </Field>
          <Field label="Номер телефона *" error={errors.phone}>
            <input
              type="tel"
              placeholder="+7 928 000 0000"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              className={inputCls(errors.phone)}
            />
          </Field>
          <Field label="WhatsApp (если отличается от телефона)">
            <input
              type="tel"
              placeholder="+7 928 000 0000"
              value={form.whatsapp}
              onChange={(e) => set("whatsapp", e.target.value)}
              className={inputCls()}
            />
          </Field>
        </Section>

        {/* Аккаунт */}
        <Section title="Аккаунт *">
          <p className="text-sm text-slate-500 -mt-1">
            Укажите email и пароль, чтобы войти в личный кабинет мастера после одобрения заявки.
          </p>
          <Field label="E-mail" error={errors.email}>
            <input
              type="email"
              placeholder="example@mail.ru"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              className={inputCls(errors.email)}
              autoComplete="email"
            />
          </Field>
          <Field label="Пароль (минимум 6 символов)" error={errors.password}>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                placeholder="Минимум 6 символов"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                className={inputCls(errors.password) + " pr-10"}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
        </Section>

        {/* Местоположение */}
        <Section title="Местоположение">
          <Field label="Город *" error={errors.city}>
            <CityCombobox
              value={form.city}
              onChange={(v) => set("city", v)}
              error={errors.city}
              placeholder="Введите или выберите город"
            />
          </Field>
          <Field label="Районы работы" hint="Через запятую: Центр, Кала, ул. Эминова">
            <input
              type="text"
              placeholder="Центр, Кала, Старый город"
              value={form.districts}
              onChange={(e) => set("districts", e.target.value)}
              className={inputCls()}
            />
          </Field>
        </Section>

        {/* Специализация */}
        <Section title="Специализация *">
          {errors.categoryIds && (
            <p className="text-red-500 text-sm -mt-2">{errors.categoryIds}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = form.categoryIds.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:border-emerald-400"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </Section>

        {/* Опыт и цены */}
        <Section title="Опыт и цены">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Опыт (лет)">
              <input
                type="number"
                min={0}
                max={50}
                placeholder="5"
                value={form.experience}
                onChange={(e) => set("experience", e.target.value)}
                className={inputCls()}
              />
            </Field>
            <Field label="Цена выезда (₽)">
              <input
                type="number"
                min={0}
                placeholder="500"
                value={form.priceFrom}
                onChange={(e) => set("priceFrom", e.target.value)}
                className={inputCls()}
              />
            </Field>
          </div>
          <Field label="Прайс-лист" hint="Кратко опишите цены на основные услуги (необязательно)">
            <textarea
              rows={3}
              placeholder={"Выезд — 500 ₽\nУстановка розетки — от 300 ₽\nМонтаж проводки — от 1000 ₽"}
              value={form.priceDescription}
              onChange={(e) => set("priceDescription", e.target.value)}
              className={inputCls()}
            />
          </Field>
        </Section>

        {/* О себе */}
        <Section title="О себе *">
          <Field label="Расскажите о себе и своих услугах" error={errors.about}>
            <textarea
              rows={5}
              placeholder="Занимаюсь электромонтажом уже 10 лет. Делаю всё быстро и качественно: от замены розеток до полной разводки проводки в квартире. Работаю без выходных..."
              value={form.about}
              onChange={(e) => set("about", e.target.value)}
              className={inputCls(errors.about)}
            />
            <p className="text-xs text-slate-400 mt-1">
              {form.about.trim().length} симв. (минимум 30)
            </p>
          </Field>
        </Section>

        {/* Фото */}
        <Section title="Фото работ (необязательно)">
          <p className="text-sm text-slate-500 -mt-1">
            Вставьте ссылки на фото (каждая с новой строки). Также можно отправить фото в WhatsApp после заполнения анкеты.
          </p>
          <textarea
            rows={3}
            placeholder={"https://example.com/photo1.jpg\nhttps://example.com/photo2.jpg"}
            value={form.photoUrls}
            onChange={(e) => set("photoUrls", e.target.value)}
            className={inputCls()}
          />
        </Section>

        {/* Согласие */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.agreement}
              onChange={(e) => set("agreement", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
            />
            <span className="text-sm text-slate-600">
              Я согласен(а) на обработку персональных данных в соответствии с{" "}
              <Link href="/privacy" className="text-emerald-600 underline">
                Политикой конфиденциальности
              </Link>
            </span>
          </label>
          {errors.agreement && (
            <p className="text-red-500 text-sm mt-2">{errors.agreement}</p>
          )}
        </div>

        {serverError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <Button type="submit" size="lg" disabled={loading} className="w-full gap-2">
          {loading
            ? <><Loader2 className="h-4 w-4 animate-spin" />Отправка...</>
            : "Отправить заявку"
          }
        </Button>

        <p className="text-center text-xs text-slate-400 pb-4">
          После проверки администратором ваш профиль появится в каталоге мастеров.
        </p>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <h2 className="font-bold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  label, hint, error, children,
}: {
  label: string; hint?: string; error?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      {hint && <p className="text-xs text-slate-400 mb-1">{hint}</p>}
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function inputCls(error?: string) {
  return `w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition bg-white ${
    error
      ? "border-red-300 focus:border-red-400"
      : "border-slate-200 focus:border-emerald-500"
  }`;
}
