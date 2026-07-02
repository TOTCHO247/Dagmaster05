"use client";

import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { MasterCard } from "@/components/cards/MasterCard";
import { Button } from "@/components/ui/button";
import { CITIES } from "@/data/mock-data";
import { pluralize } from "@/lib/utils";
import type { Master, Category, City } from "@/types";

type SortType = "rating" | "price" | "orders" | "new";

interface Props {
  initialMasters: Master[];
  categories: Category[];
}

export default function MastersPage({ initialMasters, categories }: Props) {
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<City | "">("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<SortType>("rating");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...initialMasters];

    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.profession.toLowerCase().includes(q) ||
          m.categories.some((c) => categories.find((cat) => cat.id === c)?.name.toLowerCase().includes(q))
      );
    }

    if (selectedCity) list = list.filter((m) => m.city === selectedCity);
    if (selectedCategory) list = list.filter((m) => m.categories.includes(selectedCategory));
    if (onlyVerified) list = list.filter((m) => m.isVerified);
    if (onlyAvailable) list = list.filter((m) => m.isAvailableToday);

    switch (sort) {
      case "rating": list.sort((a, b) => b.rating - a.rating); break;
      case "price": list.sort((a, b) => a.priceFrom - b.priceFrom); break;
      case "orders": list.sort((a, b) => b.completedOrders - a.completedOrders); break;
      case "new": list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); break;
    }

    return list;
  }, [query, selectedCity, selectedCategory, onlyVerified, onlyAvailable, sort, initialMasters, categories]);

  const hasFilters = selectedCity || selectedCategory || onlyVerified || onlyAvailable;

  const clearFilters = () => {
    setSelectedCity("");
    setSelectedCategory("");
    setOnlyVerified(false);
    setOnlyAvailable(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">
          Мастера в Дагестане
        </h1>
        <p className="text-slate-500">Найдено {pluralize(filtered.length, "специалист", "специалиста", "специалистов")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm">
        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-200 focus-within:border-emerald-400">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по имени или профессии..."
              className="flex-1 bg-transparent text-sm outline-none text-slate-900 placeholder:text-slate-400"
            />
            {query && (
              <button onClick={() => setQuery("")}>
                <X className="h-4 w-4 text-slate-400 hover:text-slate-600" />
              </button>
            )}
          </div>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value as City | "")}
            className="h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer"
          >
            <option value="">Все города</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <Button
            variant={showFilters ? "default" : "outline"}
            size="sm"
            className="gap-2 h-11"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Фильтры
            {hasFilters && <span className="h-2 w-2 rounded-full bg-red-500" />}
          </Button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">КАТЕГОРИЯ</p>
              <div className="flex flex-wrap gap-2">
                {categories.slice(0, 9).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(selectedCategory === cat.id ? "" : cat.id)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                      selectedCategory === cat.id
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyVerified}
                  onChange={(e) => setOnlyVerified(e.target.checked)}
                  className="rounded accent-emerald-600"
                />
                <span className="text-sm text-slate-700">Только проверенные</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="rounded accent-emerald-600"
                />
                <span className="text-sm text-slate-700">Свободны сегодня</span>
              </label>
              {hasFilters && (
                <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-700 ml-2 cursor-pointer">
                  Сбросить фильтры
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
        <span className="text-xs text-slate-500 shrink-0">Сортировка:</span>
        {(["rating", "price", "orders", "new"] as SortType[]).map((s) => (
          <button
            key={s}
            onClick={() => setSort(s)}
            className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
              sort === s
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
            }`}
          >
            {{ rating: "По рейтингу", price: "По цене", orders: "По заказам", new: "Новые" }[s]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-lg font-semibold text-slate-700">Мастера не найдены</p>
          <p className="text-slate-500 mt-1 text-sm">Попробуйте изменить фильтры или поискать по другим ключевым словам</p>
          <Button onClick={clearFilters} variant="outline" className="mt-4">Сбросить фильтры</Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((master) => (
            <MasterCard key={master.id} master={master} />
          ))}
        </div>
      )}
    </div>
  );
}
