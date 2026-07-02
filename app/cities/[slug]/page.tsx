export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ChevronRight } from "lucide-react";
import { MasterCard } from "@/components/cards/MasterCard";
import { Button } from "@/components/ui/button";
import { CITY_DATA } from "@/data/mock-data";
import { getMastersByCity, getCategories } from "@/lib/db/queries";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITY_DATA.find((c) => c.slug === slug);
  if (!city) return { title: "Город не найден" };
  return {
    title: `Мастера в ${city.name} — вызвать специалиста на дом`,
    description: `Проверенные мастера в ${city.name}: электрик, сантехник, грузчики, сборка мебели. ${city.masters} специалистов. Заявка бесплатно.`,
  };
}

export default async function CityPage({ params }: Props) {
  const { slug } = await params;
  const city = CITY_DATA.find((c) => c.slug === slug);
  if (!city) notFound();

  const [cityMasters, allCategories] = await Promise.all([
    getMastersByCity(city.name),
    getCategories(),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6">
        <Link href="/" className="hover:text-emerald-600">Главная</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/cities" className="hover:text-emerald-600">Города</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-slate-700">{city.name}</span>
      </nav>

      {/* Hero */}
      <div className="bg-gradient-to-br from-emerald-50 to-blue-50 rounded-2xl p-6 sm:p-10 mb-8 text-center">
        <span className="text-5xl mb-4 block">{city.image}</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          Мастера в {city.name}
        </h1>
        <p className="text-slate-600 mb-4">
          {cityMasters.length} специалистов · {city.requests} открытых заявок
        </p>
        <Link href={`/create-request?city=${city.name}`}>
          <Button size="lg">Оставить заявку в {city.name}</Button>
        </Link>
      </div>

      {/* Services in city */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Услуги в {city.name}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {allCategories.slice(0, 6).map((cat) => (
            <Link key={cat.id} href={`/categories/${cat.slug}?city=${city.name}`}>
              <div className="bg-white border border-slate-200 rounded-xl p-3 text-center hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer">
                <p className="text-xs font-semibold text-slate-700 leading-tight">{cat.name}</p>
                <p className="text-xs text-emerald-600 mt-1">от {cat.priceFrom} ₽</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Masters */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            Мастера в {city.name} ({cityMasters.length})
          </h2>
        </div>

        {cityMasters.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <MapPin className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-700 font-semibold">Мастера появятся скоро</p>
            <p className="text-slate-500 text-sm mt-1 mb-4">Оставьте заявку — мы найдём специалиста</p>
            <Link href="/create-request">
              <Button>Оставить заявку</Button>
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {cityMasters.map((m) => <MasterCard key={m.id} master={m} />)}
          </div>
        )}
      </div>

      {/* SEO Text */}
      <div className="mt-10 bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-bold text-slate-900 mb-3">О сервисе в {city.name}</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm text-slate-600 leading-relaxed">
          <p>
            <strong>Мастер 05</strong> — платформа проверенных мастеров в {city.name}.
            Найдите электрика, сантехника, мастера по сборке мебели, грузчиков и других специалистов.
          </p>
          <p>
            Оставьте заявку бесплатно — мастера из {city.name} сами предложат цену и удобное время.
            Вы выбираете лучшего по рейтингу и отзывам.
          </p>
        </div>
      </div>
    </div>
  );
}
