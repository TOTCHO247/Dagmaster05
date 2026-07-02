"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Zap, Droplets, Lock, Users, Wind, Truck, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const URGENT_TYPES = [
  { id: "electricity", label: "Нет света", icon: Zap, color: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200", category: "elektrik" },
  { id: "water", label: "Прорвало трубу", icon: Droplets, color: "bg-blue-100 text-blue-700 hover:bg-blue-200", category: "santehnik" },
  { id: "lock", label: "Заклинил замок", icon: Lock, color: "bg-slate-100 text-slate-700 hover:bg-slate-200", category: "zamki" },
  { id: "movers", label: "Нужны грузчики", icon: Users, color: "bg-orange-100 text-orange-700 hover:bg-orange-200", category: "gruzchiki" },
  { id: "ac", label: "Сломался кондиционер", icon: Wind, color: "bg-sky-100 text-sky-700 hover:bg-sky-200", category: "kondicionery" },
  { id: "transport", label: "Срочная перевозка", icon: Truck, color: "bg-purple-100 text-purple-700 hover:bg-purple-200", category: "gazel-perevozki" },
];

export function UrgentRequest() {
  const router = useRouter();
  const [infoOpen, setInfoOpen] = useState(false);

  const handleUrgent = (category: string) => {
    router.push(`/create-request?category=${category}&urgency=urgent`);
  };

  return (
    <section className="bg-red-50 border-y border-red-100 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-red-100 rounded-full px-4 py-1.5 mb-3">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <span className="text-sm font-bold text-red-700">Срочно нужен мастер?</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Выберите проблему — мы найдём мастера</h2>
          <div className="flex items-center justify-center gap-2 mt-1">
            <p className="text-slate-500 text-sm">Мастера увидят срочную заявку и откликнутся быстро</p>
            <div className="relative">
              <button
                onClick={() => setInfoOpen((v) => !v)}
                className="h-5 w-5 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center transition-colors shrink-0"
                aria-label="Что такое срочная заявка?"
              >
                <Info className="h-3 w-3 text-slate-600" />
              </button>
              {infoOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setInfoOpen(false)} />
                  <div className="absolute left-1/2 -translate-x-1/2 top-7 z-50 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 text-left">
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-bold text-slate-900 text-sm">Что такое срочная заявка?</p>
                      <button onClick={() => setInfoOpen(false)} className="text-slate-400 hover:text-slate-600 ml-2">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Срочная заявка отображается у мастеров с пометкой <strong className="text-red-600">⚡ СРОЧНО</strong> и показывается первой в ленте.
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed mt-2">
                      Мастера стараются откликнуться на такие заявки в течение <strong>15–30 минут</strong> и готовы выехать немедленно.
                    </p>
                    <p className="text-xs text-slate-400 mt-2">Подходит для аварий: прорыв трубы, нет света, заклинил замок и т.д.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {URGENT_TYPES.map(({ id, label, icon: Icon, color, category }) => (
            <button
              key={id}
              onClick={() => handleUrgent(category)}
              className={`flex items-center gap-3 p-3.5 rounded-2xl border border-transparent transition-all duration-200 hover:scale-[1.02] hover:shadow-sm cursor-pointer text-left ${color}`}
            >
              <div className="h-10 w-10 rounded-xl bg-white/60 flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold leading-tight">{label}</span>
            </button>
          ))}
        </div>

        <div className="text-center">
          <Button
            variant="urgent"
            size="lg"
            onClick={() => router.push("/create-request?urgency=urgent")}
            className="gap-2"
          >
            <AlertCircle className="h-4 w-4" />
            Оставить срочную заявку
          </Button>
        </div>
      </div>
    </section>
  );
}
