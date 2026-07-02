import type { Metadata } from "next";
import { Shield, Phone, Star, AlertTriangle, CheckCircle2, Lock, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Безопасность и проверка мастеров — Мастер 05",
};

const STEPS = [
  { icon: Phone, title: "Подтверждаем номер телефона", desc: "При регистрации каждый мастер подтверждает свой номер телефона через SMS." },
  { icon: UserCheck, title: "Проверяем профиль", desc: "Администраторы вручную проверяют информацию о каждом мастере перед публикацией." },
  { icon: Star, title: "Собираем отзывы", desc: "Отзывы оставляют только реальные заказчики после выполненного заказа. Фальшивые отзывы удаляются." },
  { icon: AlertTriangle, title: "Принимаем жалобы", desc: "Любой пользователь может пожаловаться на мастера. Мы рассматриваем каждое обращение." },
  { icon: Lock, title: "Блокируем нарушителей", desc: "Недобросовестные мастера навсегда блокируются на платформе без возможности возврата." },
  { icon: CheckCircle2, title: "Присваиваем бейдж", desc: "Мастера, прошедшие полную проверку, получают бейдж «Проверенный мастер»." },
];

const TIPS = [
  "Всегда проверяйте рейтинг и отзывы мастера перед заказом",
  "Лично встречайтесь с мастером перед началом работ",
  "Уточняйте стоимость до начала работ и фиксируйте договорённости",
  "Не платите 100% предоплату незнакомому мастеру",
  "После работы оставьте отзыв — это поможет другим",
  "При проблемах пишите нам — мы разберёмся",
];

export default function SafetyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <div className="h-16 w-16 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <Shield className="h-8 w-8 text-emerald-600" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          Как мы проверяем мастеров
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          Безопасность — наш приоритет. Мы делаем всё, чтобы вы могли доверять мастерам на нашей платформе.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {STEPS.map(({ icon: Icon, title, desc }, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="h-11 w-11 rounded-xl bg-emerald-100 flex items-center justify-center mb-4">
              <Icon className="h-5 w-5 text-emerald-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-8">
        <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          Советы для безопасного заказа
        </h2>
        <ul className="space-y-2">
          {TIPS.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
              <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              {tip}
            </li>
          ))}
        </ul>
      </div>

      <div className="text-center bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-bold text-slate-900 mb-2">Есть проблема с мастером?</h2>
        <p className="text-slate-500 text-sm mb-4">
          Напишите нам — мы разберёмся в течение 24 часов
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a href="https://wa.me/79280000000" target="_blank" rel="noopener noreferrer">
            <Button className="gap-2">Написать в WhatsApp</Button>
          </a>
          <a href="mailto:help@master05.ru">
            <Button variant="outline" className="gap-2">Написать на email</Button>
          </a>
        </div>
      </div>
    </div>
  );
}
