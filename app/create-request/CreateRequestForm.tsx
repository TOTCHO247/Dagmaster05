"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, ChevronRight, ChevronLeft, Upload, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { CityCombobox } from "@/components/ui/city-combobox";
import { CategorySelect } from "@/components/ui/category-select";
import type { Category } from "@/types";

// Проверяет, что строка содержит хотя бы 3 разных символа (защита от "фывфывфывфыв")
const meaningfulText = (min: number, msg: string) =>
  z.string()
    .min(min, msg)
    .refine((v) => new Set(v.replace(/\s/g, "")).size >= 3, "Введите осмысленный текст");

const schema = z.object({
  title: meaningfulText(5, "Минимум 5 символов"),
  categoryId: z.string().min(1, "Выберите категорию"),
  city: z.string().min(1, "Выберите город"),
  district: z.string().optional(),
  deadline: z.string().min(1, "Укажите срок"),
  urgency: z.enum(["normal", "urgent"]),
  description: meaningfulText(10, "Минимум 10 символов"),
  budget: z.string().optional(),
  name: z.string().min(2, "Введите ваше имя"),
  phone: z.string().min(10, "Введите номер телефона"),
  whatsapp: z.string().optional(),
  agreement: z.boolean().refine((v) => v === true, "Необходимо согласие"),
});

type FormData = z.infer<typeof schema>;

const STEPS = ["Задача", "Детали", "Контакты"];

interface Props {
  categories: Category[];
}

export function CreateRequestForm({ categories }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("dagmaster_user");
      if (stored) setCurrentUserId(JSON.parse(stored).id ?? null);
    } catch { /* ignore */ }
  }, []);

  const defaultUrgency = searchParams?.get("urgency") === "urgent" ? "urgent" : "normal";
  const defaultCategory = categories.find(c => c.slug === searchParams?.get("category"))?.id || "";

  const { register, handleSubmit, watch, setValue, formState: { errors }, trigger } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      urgency: defaultUrgency,
      categoryId: defaultCategory,
      city: "Дербент",
      deadline: "сегодня",
      agreement: false,
    },
  });

  const urgency = watch("urgency");
  const deadline = watch("deadline");

  const nextStep = async () => {
    const fields: (keyof FormData)[][] = [
      ["title", "categoryId", "city", "urgency"],
      ["deadline", "description"],
      ["name", "phone", "agreement"],
    ];
    const valid = await trigger(fields[step]);
    if (valid) setStep((s) => s + 1);
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/requests/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title,
          categoryId: data.categoryId,
          city: data.city,
          district: data.district,
          urgency: data.urgency,
          deadline: data.deadline,
          description: data.description,
          budget: data.budget,
          name: data.name,
          userId: currentUserId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Ошибка");
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Ошибка. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Заявка отправлена!</h1>
        <p className="text-slate-600 mb-2">Мастера уже видят вашу заявку.</p>
        <p className="text-slate-500 text-sm mb-8">Обычно первые отклики приходят в течение 30 минут — 1 часа.</p>
        <div className="flex flex-col gap-3">
          <Button size="lg" onClick={() => router.push("/requests")}>Смотреть заявки</Button>
          <Button variant="outline" size="lg" onClick={() => { setSubmitted(false); setStep(0); }}>
            Создать ещё заявку
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Оставить заявку</h1>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
              i < step ? "bg-emerald-600 text-white" :
              i === step ? "bg-emerald-600 text-white ring-4 ring-emerald-100" :
              "bg-slate-200 text-slate-500"
            )}>
              {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            <span className={cn("text-xs font-medium", i === step ? "text-emerald-700" : "text-slate-400")}>
              {s}
            </span>
            {i < STEPS.length - 1 && (
              <div className={cn("flex-1 h-0.5", i < step ? "bg-emerald-400" : "bg-slate-200")} />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {step === 0 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-bold text-slate-900 mb-4">Что нужно сделать?</h2>

              {urgency === "urgent" && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 mb-4">
                  <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                  <span className="text-sm font-semibold text-red-700">Срочная заявка — мастера увидят первыми</span>
                </div>
              )}

              <div className="space-y-4">
                <Input
                  label="Коротко о задаче *"
                  placeholder="Например: починить кран на кухне"
                  error={errors.title?.message}
                  {...register("title")}
                />

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Категория услуги *</label>
                  <CategorySelect
                    categories={categories}
                    value={watch("categoryId")}
                    onChange={(v) => setValue("categoryId", v)}
                    error={errors.categoryId?.message}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Город *</label>
                  <CityCombobox
                    value={watch("city")}
                    onChange={(v) => setValue("city", v)}
                    placeholder="Введите или выберите город"
                  />
                </div>

                <Input
                  label="Район / примерный адрес"
                  placeholder="Например: Центр, ул. Герейханова"
                  {...register("district")}
                />

                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">Срочность *</p>
                  <div className="grid grid-cols-2 gap-3">
                    {(["normal", "urgent"] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setValue("urgency", u)}
                        className={cn(
                          "py-3 px-4 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer",
                          urgency === u
                            ? u === "urgent" ? "border-red-500 bg-red-50 text-red-700" : "border-emerald-500 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 text-slate-500 hover:border-slate-300"
                        )}
                      >
                        {u === "normal" ? "🕐 Обычная" : "⚡ Срочно"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-bold text-slate-900 mb-4">Детали задачи</h2>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Когда нужно? *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {["сегодня", "завтра", "в течение недели", "выбрать дату"].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setValue("deadline", d)}
                        className={cn(
                          "py-2.5 px-3 rounded-xl border text-sm font-medium transition-all cursor-pointer text-left",
                          deadline === d
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 text-slate-600 hover:border-slate-300"
                        )}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                  {errors.deadline && <p className="text-xs text-red-500">{errors.deadline.message}</p>}
                </div>

                <Textarea
                  label="Описание задачи *"
                  placeholder="Опишите подробнее: что сломалось, что нужно сделать, какие материалы есть..."
                  error={errors.description?.message}
                  {...register("description")}
                />

                <Input
                  label="Бюджет (необязательно)"
                  type="number"
                  placeholder="Например: 2000"
                  {...register("budget")}
                />

                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-emerald-300 transition-colors cursor-pointer">
                  <Upload className="h-6 w-6 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Прикрепить фото или видео</p>
                  <p className="text-xs text-slate-400 mt-1">Это поможет мастеру лучше понять задачу</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-bold text-slate-900 mb-4">Ваши контакты</h2>
              <p className="text-sm text-slate-500 mb-4">
                Мастера свяжутся с вами напрямую. Данные видны только откликнувшимся мастерам.
              </p>

              <div className="space-y-4">
                <Input
                  label="Ваше имя *"
                  placeholder="Как вас зовут?"
                  error={errors.name?.message}
                  {...register("name")}
                />
                <Input
                  label="Телефон *"
                  type="tel"
                  placeholder="+7 928 000-00-00"
                  error={errors.phone?.message}
                  {...register("phone")}
                />
                <Input
                  label="WhatsApp (если отличается)"
                  type="tel"
                  placeholder="+7 928 000-00-00"
                  {...register("whatsapp")}
                />

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("agreement")}
                    className="mt-0.5 accent-emerald-600"
                  />
                  <span className="text-xs text-slate-500 leading-relaxed">
                    Я согласен(а) на{" "}
                    <a href="/personal-data" className="text-emerald-600 underline" target="_blank">
                      обработку персональных данных
                    </a>{" "}
                    и принимаю{" "}
                    <a href="/terms" className="text-emerald-600 underline" target="_blank">
                      пользовательское соглашение
                    </a>
                  </span>
                </label>
                {errors.agreement && <p className="text-xs text-red-500">{errors.agreement.message}</p>}
              </div>
            </div>
          </div>
        )}

        {submitError && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          {step > 0 && (
            <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)} className="gap-2" disabled={submitting}>
              <ChevronLeft className="h-4 w-4" />
              Назад
            </Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={nextStep} className="flex-1 gap-2" disabled={submitting}>
              Далее
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" className="flex-1 gap-2" size="lg" disabled={submitting}>
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" />Отправка...</> : "Отправить заявку"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
