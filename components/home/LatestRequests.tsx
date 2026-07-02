import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RequestCard } from "@/components/cards/RequestCard";
import { Button } from "@/components/ui/button";
import { getRequests } from "@/lib/db/queries";

export async function LatestRequests() {
  const all = await getRequests();
  const latest = all.slice(0, 4);

  return (
    <section className="py-14 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">
              Последние заявки
            </h2>
            <p className="text-slate-500">Мастерам нужна работа прямо сейчас</p>
          </div>
          <Link href="/requests">
            <Button variant="ghost" size="sm" className="gap-1 hidden sm:flex">
              Все заявки
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {latest.map((req) => (
            <RequestCard key={req.id} request={req} showRespond={false} />
          ))}
        </div>

        <div className="text-center mt-6">
          <Link href="/requests">
            <Button variant="outline">Смотреть все заявки</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
