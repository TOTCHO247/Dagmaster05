import { ClipboardList, Users, CheckCircle2, Star } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Оставьте заявку",
    description: "Опишите задачу, укажите город и удобное время. Это бесплатно и занимает 2 минуты.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    number: "02",
    icon: Users,
    title: "Мастера откликаются",
    description: "Подходящие мастера видят заявку и предлагают свою цену и время приезда.",
    color: "bg-purple-100 text-purple-600",
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Выберите подходящего",
    description: "Сравните цены, отзывы и рейтинг. Выберите мастера и свяжитесь с ним напрямую.",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    number: "04",
    icon: Star,
    title: "Оставьте отзыв",
    description: "После выполнения работы оцените мастера. Это помогает другим сделать правильный выбор.",
    color: "bg-amber-100 text-amber-600",
  },
];

export function HowItWorks() {
  return (
    <section className="py-14 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
            Как это работает
          </h2>
          <p className="text-slate-500">Найти мастера просто — всего 4 шага</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative">
                {/* Connector line */}
                {index < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[60%] right-[-40%] h-0.5 bg-gradient-to-r from-slate-200 to-transparent z-0" />
                )}
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className={`h-16 w-16 rounded-2xl flex items-center justify-center mb-4 ${step.color}`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <div className="text-3xl font-black text-slate-100 absolute -top-2 -left-1 select-none">
                    {step.number}
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
