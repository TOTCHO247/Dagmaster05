export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { CategoryCard } from "@/components/cards/CategoryCard";
import { getCategories } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Все услуги — категории мастеров",
  description: "Электрик, сантехник, сборка мебели, ремонт, грузчики, уборка и другие услуги в Дагестане.",
};

export default async function CategoriesPage() {
  const cats = await getCategories();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          Все категории услуг
        </h1>
        <p className="text-slate-500">
          {cats.length} категорий · Найдите нужного специалиста
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {cats.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
