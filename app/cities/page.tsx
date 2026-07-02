import type { Metadata } from "next";
import Link from "next/link";
import { Users, FileText, ArrowRight } from "lucide-react";
import { CITY_DATA } from "@/data/mock-data";

export const metadata: Metadata = {
  title: "Мастера по городам Дагестана",
  description: "Найдите проверенного мастера в вашем городе Дагестана.",
};

export default function CitiesPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          Города Дагестана
        </h1>
        <p className="text-slate-500">Мастера по всему Дагестану</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CITY_DATA.map((city) => (
          <Link key={city.slug} href={`/cities/${city.slug}`}>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-emerald-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group">
              <span className="text-4xl block mb-3">{city.image}</span>
              <h2 className="font-bold text-slate-900 text-lg group-hover:text-emerald-700 transition-colors mb-1">
                {city.name}
              </h2>
              <p className="text-xs text-slate-400 mb-3">{city.description}</p>
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-emerald-500" />
                  {city.masters} мастеров
                </span>
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-blue-500" />
                  {city.requests} заявок
                </span>
              </div>
              <div className="flex items-center gap-1 mt-3 text-xs text-emerald-600 font-semibold group-hover:gap-2 transition-all">
                Смотреть мастеров
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
