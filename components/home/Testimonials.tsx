import { Star, Quote } from "lucide-react";

const REVIEWS = [
  { name: "Патимат К.", city: "Дербент", text: "Оставила заявку на ремонт крана в 10 утра, уже в 12 пришёл мастер. Сделал всё аккуратно, цена была честной. Очень удобно!", rating: 5, service: "Сантехник" },
  { name: "Муса А.", city: "Каспийск", text: "Наконец-то нормальный сервис для Дагестана! Нашёл мастера по сборке мебели, не пришлось обзванивать всех знакомых. Рекомендую.", rating: 5, service: "Сборка мебели" },
  { name: "Заира Г.", city: "Махачкала", text: "Пользовалась дважды. Первый раз — электрик, второй — сборка шкафа. Оба раза довольна. Мастера приходили вовремя.", rating: 5, service: "Электрик" },
  { name: "Ахмед Р.", city: "Дербент", text: "Хороший сервис. Нашёл грузчиков на переезд за несколько часов. Ребята работали быстро и аккуратно.", rating: 4, service: "Грузчики" },
  { name: "Аминат Б.", city: "Избербаш", text: "Срочно понадобился мастер по замкам — забыла ключи. Через 25 минут приехал мастер. Вскрыл без повреждений. Спасибо!", rating: 5, service: "Замки" },
  { name: "Саид М.", city: "Дербент", text: "Установили кондиционер. Всё чисто, аккуратно. Мастер объяснил как пользоваться и что делать при поломке.", rating: 5, service: "Кондиционер" },
];

export function Testimonials() {
  return (
    <section className="py-14 px-4 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
            Что говорят клиенты
          </h2>
          <p className="text-slate-500">Отзывы реальных людей из Дагестана</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {REVIEWS.map((review, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }, (_, j) => (
                    <Star
                      key={j}
                      className={`h-4 w-4 ${j < review.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}
                    />
                  ))}
                </div>
                <Quote className="h-5 w-5 text-emerald-200" />
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">&quot;{review.text}&quot;</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{review.name}</p>
                  <p className="text-xs text-slate-400">{review.city}</p>
                </div>
                <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-2.5 py-1">
                  {review.service}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
