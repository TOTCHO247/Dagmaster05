export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getPriceItems, getCategories } from "@/lib/db/queries";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Средние цены на услуги мастеров в Дагестане",
  description: "Справочник средних цен на услуги: электрик, сантехник, сборка мебели, грузчики и другие. Дербент, Махачкала, Дагестан.",
};

export default async function PricesPage() {
  const [priceList, allCats] = await Promise.all([getPriceItems(), getCategories()]);
  const categories = allCats.filter((c) =>
    priceList.some((p) => p.categoryId === c.id)
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          Средние цены на услуги
        </h1>
        <p className="text-slate-500">
          Ориентировочные цены мастеров в Дагестане. Реальная стоимость зависит от объёма работ.
        </p>
      </div>

      {categories.map((cat) => {
        const items = priceList.filter((p) => p.categoryId === cat.id);
        return (
          <div key={cat.id} className="mb-6">
            <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
              <span className={`inline-flex px-2.5 py-0.5 rounded-lg text-sm ${cat.color}`}>
                {cat.name}
              </span>
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              {items.map((item, i) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between px-5 py-3.5 ${
                    i < items.length - 1 ? "border-b border-slate-100" : ""
                  }`}
                >
                  <span className="text-sm text-slate-700">{item.service}</span>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-emerald-600">
                      от {formatPrice(item.priceFrom)}
                      {item.priceTo && ` — ${formatPrice(item.priceTo)}`}
                    </span>
                    {item.unit && (
                      <span className="text-xs text-slate-400 ml-1">/ {item.unit}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mt-6">
        <p className="text-sm text-amber-800">
          <strong>Важно:</strong> Цены ориентировочные. Мастера сами называют цену на конкретный заказ.
          Оставьте заявку и получите реальные предложения.
        </p>
      </div>
    </div>
  );
}
