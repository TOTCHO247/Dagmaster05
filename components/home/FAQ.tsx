"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Сколько стоит оставить заявку?",
    a: "Для заказчиков сервис полностью бесплатный. Вы оставляете заявку, получаете отклики мастеров и выбираете подходящего. Платите только за работу мастера.",
  },
  {
    q: "Как мастера проверяются?",
    a: "Мы проверяем номер телефона каждого мастера при регистрации. Мастера с бейджем «Проверенный» также прошли дополнительную проверку документов администратором.",
  },
  {
    q: "Что если мастер сделает плохо?",
    a: "Вы можете оставить честный отзыв после выполнения работы. Если есть серьёзная проблема — напишите нам, мы разберёмся и при необходимости заблокируем мастера.",
  },
  {
    q: "Как быстро придут отклики?",
    a: "Обычно первые отклики приходят в течение 30 минут — 2 часов. На срочные заявки мастера откликаются быстрее.",
  },
  {
    q: "Работает ли сервис в небольших городах?",
    a: "Да, мы работаем по всему Дагестану: Дербент, Махачкала, Каспийск, Избербаш, Дагестанские Огни, Буйнакск, Хасавюрт, Кизляр и другие населённые пункты.",
  },
  {
    q: "Как мастеру начать получать заказы?",
    a: "Зарегистрируйтесь, заполните профиль, укажите специализацию и город. Первые 3 отклика в месяц бесплатны. Для большего количества откликов — выберите подходящий тариф.",
  },
];

export function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section className="py-14 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
            Часто задаваемые вопросы
          </h2>
          <p className="text-slate-500">Ответы на самые популярные вопросы</p>
        </div>

        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
            >
              <button
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
              >
                <span className="font-semibold text-slate-900 text-sm">{faq.q}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-slate-400 transition-transform shrink-0 ml-4",
                    openIdx === i && "rotate-180"
                  )}
                />
              </button>
              {openIdx === i && (
                <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                  <div className="pt-3">{faq.a}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
