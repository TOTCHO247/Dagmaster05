export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { PromotionCard } from "@/components/cards/PromotionCard";
import { getPromotions } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Акции мастеров в Дагестане",
  description: "Специальные предложения и скидки от проверенных мастеров. Дербент, Махачкала, Каспийск.",
};

export default async function PromotionsPage() {
  const promos = await getPromotions();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          Акции мастеров
        </h1>
        <p className="text-slate-500">Специальные предложения от проверенных специалистов</p>
      </div>

      {promos.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-4xl mb-4">🎁</p>
          <p className="text-xl font-semibold text-slate-600">Акций пока нет</p>
          <p className="text-sm mt-2">Мастера скоро добавят специальные предложения</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {promos.map((promo) => (
            <PromotionCard key={promo.id} promotion={promo} />
          ))}
        </div>
      )}
    </div>
  );
}
