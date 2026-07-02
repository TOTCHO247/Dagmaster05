import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryCard } from "@/components/cards/CategoryCard";
import { Button } from "@/components/ui/button";
import { getCategories } from "@/lib/db/queries";

export async function Categories() {
  const all = await getCategories();
  const popular = all.slice(0, 8);

  return (
    <section className="py-14 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">
              Популярные услуги
            </h2>
            <p className="text-slate-500">Найдите нужного специалиста по категориям</p>
          </div>
          <Link href="/categories">
            <Button variant="ghost" size="sm" className="gap-1 hidden sm:flex">
              Все услуги
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {popular.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>

        <div className="text-center mt-6">
          <Link href="/categories">
            <Button variant="outline">Все категории услуг</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
