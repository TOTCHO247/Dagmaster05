import Link from "next/link";
import { TrendingUp, MessageCircle, Shield, BarChart2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const BENEFITS = [
  { icon: TrendingUp, title: "Получайте заказы каждый день", desc: "Мы присылаем вам заявки по вашей специализации и городу" },
  { icon: MessageCircle, title: "Прямая связь с клиентом", desc: "Общайтесь через WhatsApp или звонок без посредников" },
  { icon: Shield, title: "Статус проверенного мастера", desc: "Проверенные мастера получают больше заказов и доверия" },
  { icon: BarChart2, title: "Статистика и аналитика", desc: "Смотрите сколько людей смотрит ваш профиль" },
];

export function ForMasters() {
  return (
    <section className="py-14 px-4 bg-slate-900 text-white overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-emerald-400 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-blue-400 blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto relative">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-900/50 border border-emerald-700 rounded-full px-4 py-1.5 mb-4">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400">Для мастеров</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-4">
              Получайте заказы каждый день
            </h2>
            <p className="text-slate-400 mb-6 leading-relaxed">
              Зарегистрируйтесь как мастер, заполните профиль и начните получать заявки от клиентов
              в вашем городе. Бесплатная регистрация, первые 3 отклика бесплатно.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/register/master">
                <Button size="lg" className="w-full sm:w-auto gap-2">
                  Стать мастером
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-700 text-slate-300 hover:bg-slate-800">
                  Посмотреть тарифы
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {BENEFITS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4">
                <div className="h-10 w-10 rounded-xl bg-emerald-900/60 flex items-center justify-center mb-3">
                  <Icon className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
