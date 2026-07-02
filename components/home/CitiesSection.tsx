import Link from "next/link";
import { Users, FileText } from "lucide-react";
import { CITY_DATA } from "@/data/mock-data";

export function CitiesSection() {
  return (
    <section className="py-14 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
            Работаем по всему Дагестану
          </h2>
          <p className="text-slate-500">Найдите мастера в вашем городе</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {CITY_DATA.map((city) => (
            <Link key={city.slug} href={`/cities/${city.slug}`}>
              <div className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-emerald-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-center group cursor-pointer">
                <span className="text-3xl mb-2 block">{city.image}</span>
                <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                  {city.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1">{city.description}</p>
                <div className="flex items-center justify-center gap-3 mt-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {city.masters}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    {city.requests}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
