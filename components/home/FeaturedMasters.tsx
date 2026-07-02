import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MasterCard } from "@/components/cards/MasterCard";
import { Button } from "@/components/ui/button";
import { getMasters } from "@/lib/db/queries";

export async function FeaturedMasters() {
  const all = await getMasters();
  const featured = all.filter((m) => m.isVerified).slice(0, 4);

  return (
    <section className="py-14 px-4 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">
              Проверенные мастера
            </h2>
            <p className="text-slate-500">Работают с подтверждёнными отзывами</p>
          </div>
          <Link href="/masters">
            <Button variant="ghost" size="sm" className="gap-1 hidden sm:flex">
              Все мастера
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featured.map((master) => (
            <MasterCard key={master.id} master={master} />
          ))}
        </div>

        <div className="text-center mt-6 sm:hidden">
          <Link href="/masters">
            <Button variant="outline">Смотреть всех мастеров</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
