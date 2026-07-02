export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MasterCard } from "@/components/cards/MasterCard";
import { Button } from "@/components/ui/button";
import { getCategoryBySlug, getMastersByCategoryId } from "@/lib/db/queries";
import { formatPrice } from "@/lib/utils";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return { title: "Категория не найдена" };
  return {
    title: `${cat.name} в Дагестане — найти мастера`,
    description: `${cat.name} в Дербенте, Махачкале и по всему Дагестану. ${cat.masterCount} специалистов. Цена от ${formatPrice(cat.priceFrom)}.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const masters = await getMastersByCategoryId(category.id);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6">
        <Link href="/" className="hover:text-emerald-600">Главная</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/categories" className="hover:text-emerald-600">Услуги</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-slate-700">{category.name}</span>
      </nav>

      <div className="bg-gradient-to-br from-emerald-50 to-blue-50 rounded-2xl p-6 sm:p-8 mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          {category.name} в Дагестане
        </h1>
        <p className="text-slate-600 mb-4">{category.description}</p>
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="bg-white/80 rounded-xl px-4 py-2 font-semibold text-emerald-700 border border-emerald-200">
            от {formatPrice(category.priceFrom)}
          </span>
          <span className="bg-white/80 rounded-xl px-4 py-2 text-slate-700 border border-slate-200">
            {masters.length} мастеров
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between mb-5">
        <h2 className="font-bold text-slate-900">Мастера — {category.name}</h2>
        <Link href={`/create-request?category=${category.slug}`}>
          <Button size="sm">Оставить заявку</Button>
        </Link>
      </div>

      {masters.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-lg font-semibold text-slate-700">Мастера не найдены</p>
          <p className="text-slate-500 mt-1 text-sm mb-4">Оставьте заявку — мы найдём мастера для вас</p>
          <Link href="/create-request">
            <Button>Оставить заявку</Button>
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {masters.map((m) => (
            <MasterCard key={m.id} master={m} />
          ))}
        </div>
      )}
    </div>
  );
}
