import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PromotionCard } from "@/components/cards/PromotionCard";
import { Button } from "@/components/ui/button";
import { getPromotions } from "@/lib/db/queries";

export async function Promotions() {
  const all = await getPromotions();
  const promos = all.slice(0, 3);

  if (promos.length === 0) return null;

  return (
    <section className="py-14 px-4 bg-gradient-to-br from-emerald-50 to-blue-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">
              Акции мастеров
            </h2>
            <p className="text-slate-500">Специальные предложения прямо сейчас</p>
          </div>
          <Link href="/promotions">
            <Button variant="ghost" size="sm" className="gap-1 hidden sm:flex">
              Все акции
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {promos.map((promo) => (
            <PromotionCard key={promo.id} promotion={promo} />
          ))}
        </div>
      </div>
    </section>
  );
}
