"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Zap, Shield, Star, Users, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CityCombobox } from "@/components/ui/city-combobox";

const SUGGESTIONS = [
  "починить розетку",
  "собрать шкаф",
  "вызвать грузчиков",
  "установить камеру",
  "починить кран",
  "установить кондиционер",
];

export function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("Дербент");
  const [suggIdx, setSuggIdx] = useState(0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/masters?q=${encodeURIComponent(query)}&city=${encodeURIComponent(city)}`);
    }
  };

  return (
    <section className="hero-gradient py-16 md:py-24 px-4">
      <div className="max-w-4xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full px-4 py-1.5 mb-6">
          <Zap className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700">Более 300 проверенных мастеров в Дагестане</span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight mb-4">
          Найдите проверенного{" "}
          <span className="gradient-text">мастера в Дагестане</span>
          {" "}за пару минут
        </h1>
        <p className="text-base sm:text-lg text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
          Оставьте заявку бесплатно — мастера сами предложат цену и время выполнения.
          Вы выбираете лучшего.
        </p>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-xl border border-slate-200 p-2 sm:p-3 mb-4 max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Например: ${SUGGESTIONS[suggIdx % SUGGESTIONS.length]}`}
                className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
                onFocus={() => setSuggIdx((i) => (i + 1) % SUGGESTIONS.length)}
              />
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 sm:w-48">
              <CityCombobox
                value={city}
                onChange={setCity}
                placeholder="Город"
                inline
              />
            </div>
            <Button type="submit" size="lg" className="sm:px-6 rounded-xl">
              Найти
            </Button>
          </div>
        </form>

        {/* Quick suggestions */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {SUGGESTIONS.slice(0, 4).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => router.push(`/masters?q=${encodeURIComponent(s)}&city=${encodeURIComponent(city)}`)}
              className="text-xs bg-white border border-slate-200 hover:border-emerald-300 hover:text-emerald-700 rounded-full px-3 py-1.5 text-slate-600 transition-colors cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
          <Button size="xl" onClick={() => router.push("/create-request")} className="shadow-lg shadow-emerald-200">
            Оставить заявку бесплатно
            <ChevronRight className="h-5 w-5" />
          </Button>
          <Button size="xl" variant="outline" onClick={() => router.push("/register/master")}>
            Стать мастером
          </Button>
        </div>

        {/* Trust indicators */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
          {[
            { icon: Shield, label: "Проверенные мастера", sub: "документы и отзывы" },
            { icon: Star, label: "Реальные отзывы", sub: "после выполнения" },
            { icon: Zap, label: "Срочные заявки", sub: "выезд за 30 мин" },
            { icon: Users, label: "По всему Дагестану", sub: "8 городов" },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="bg-white rounded-xl p-3 border border-slate-200 text-center">
              <div className="h-8 w-8 rounded-lg bg-emerald-100 flex items-center justify-center mx-auto mb-2">
                <Icon className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="text-xs font-semibold text-slate-800">{label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
