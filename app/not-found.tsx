export const dynamic = "force-dynamic";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-8xl font-black text-emerald-600 mb-4">404</p>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Страница не найдена</h1>
        <p className="text-slate-500 mb-8">Возможно, страница была перемещена или удалена.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button size="lg">На главную</Button>
          </Link>
          <Link href="/masters">
            <Button variant="outline" size="lg">Найти мастера</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
