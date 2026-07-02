"use client";

import { useState } from "react";
import { Check, X, CreditCard, Lock, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLANS } from "@/data/mock-data";
import { formatPrice, cn } from "@/lib/utils";

const EXTRA_ITEMS = [
  { name: "Купить 10 откликов", price: 300, icon: "📩" },
  { name: "Купить 30 откликов", price: 700, icon: "📨" },
  { name: "Купить 100 откликов", price: 1500, icon: "📬" },
  { name: "Поднять анкету на 24 ч", price: 200, icon: "⬆️" },
  { name: "Разместить акцию", price: 300, icon: "🏷️" },
];

const PLAN_ICONS: Record<string, string> = { free: "🆓", start: "🚀", pro: "⭐", top: "👑" };

interface PayItem { name: string; price: number; period?: string }

function PaymentModal({ item, onClose }: { item: PayItem; onClose: () => void }) {
  const [card, setCard] = useState("");
  const [holder, setHolder] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fmtCard = (v: string) =>
    v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  const fmtExpiry = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const raw = card.replace(/\s/g, "");
    if (raw.length < 16) { setError("Введите номер карты"); return; }
    if (!holder.trim()) { setError("Введите имя держателя карты"); return; }
    if (expiry.length < 5) { setError("Введите срок действия"); return; }
    if (cvv.length < 3) { setError("Введите CVV"); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm">{item.name}</p>
              <p className="text-xs text-slate-500">
                {formatPrice(item.price)}{item.period ? `/${item.period}` : ""}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {done ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg mb-1">Оплата прошла!</h3>
              <p className="text-slate-500 text-sm mb-5">Тариф «{item.name}» активирован</p>
              <Button onClick={onClose} className="w-full">Отлично!</Button>
            </div>
          ) : (
            <form onSubmit={handlePay} className="space-y-3" noValidate>
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm text-red-700">{error}</div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Номер карты</label>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-white focus-within:border-slate-300">
                  <CreditCard className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={card}
                    onChange={(e) => setCard(fmtCard(e.target.value))}
                    placeholder="0000 0000 0000 0000"
                    className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400 tracking-wider"
                    autoComplete="cc-number"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Имя держателя (латиницей)</label>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-white focus-within:border-slate-300">
                  <input
                    type="text"
                    value={holder}
                    onChange={(e) => setHolder(e.target.value.toUpperCase())}
                    placeholder="IVAN IVANOV"
                    className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400 tracking-wider"
                    autoComplete="cc-name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Срок действия</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-white focus-within:border-slate-300">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={expiry}
                      onChange={(e) => setExpiry(fmtExpiry(e.target.value))}
                      placeholder="ММ/ГГ"
                      className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400 tracking-wider"
                      autoComplete="cc-exp"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">CVV</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-white focus-within:border-slate-300">
                    <input
                      type="password"
                      inputMode="numeric"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                      placeholder="•••"
                      className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400 tracking-wider"
                      autoComplete="cc-csc"
                    />
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Обработка..." : `Оплатить ${formatPrice(item.price)}`}
              </Button>

              <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
                <Lock className="h-3 w-3 text-emerald-500" />
                Защищённое соединение · SSL
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PricingPage() {
  const [payItem, setPayItem] = useState<PayItem | null>(null);

  return (
    <>
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            Тарифы для мастеров
          </h1>
          <p className="text-slate-500 max-w-xl mx-auto">
            Начните бесплатно. Выберите тариф по мере роста заказов.
            Оплата ежемесячно, отменить можно в любой момент.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12 items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "bg-white rounded-2xl border border-slate-200 p-5 relative hover:shadow-md transition-shadow flex flex-col",
                (plan.isPopular || plan.id === "top") && "border-slate-300 shadow-sm"
              )}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                    ПОПУЛЯРНЫЙ
                  </span>
                </div>
              )}
              {plan.id === "top" && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">
                    МАКСИМУМ
                  </span>
                </div>
              )}

              <div className="text-3xl mb-3">{PLAN_ICONS[plan.id]}</div>
              <h3 className="text-lg font-extrabold text-slate-900 mb-1">{plan.name}</h3>

              <div className="mb-4">
                {plan.price === 0 ? (
                  <p className="text-3xl font-black text-slate-900">Бесплатно</p>
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">{formatPrice(plan.price)}</span>
                    <span className="text-slate-400 text-sm">/{plan.period}</span>
                  </div>
                )}
                <p className="text-sm text-emerald-600 font-semibold mt-1">
                  {plan.responses} откликов/мес
                </p>
              </div>

              <ul className="space-y-2 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <Button
                className="w-full mt-auto"
                variant="outline"
                onClick={() => {
                  if (plan.price === 0) {
                    window.location.href = "/register/master";
                  } else {
                    setPayItem({ name: plan.name, price: plan.price, period: plan.period });
                  }
                }}
              >
                {plan.price === 0 ? "Начать бесплатно" : "Купить"}
              </Button>
            </div>
          ))}
        </div>

        {/* Extra Actions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Отдельные действия</h2>
          <p className="text-slate-500 text-sm mb-5">Купите отклики или продвижение без подписки</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {EXTRA_ITEMS.map((item) => (
              <div
                key={item.name}
                className="border border-slate-200 rounded-xl p-4 text-center hover:border-emerald-300 hover:shadow-sm transition-all flex flex-col items-center gap-2"
              >
                <div className="text-2xl">{item.icon}</div>
                <p className="text-xs font-semibold text-slate-700 leading-tight">{item.name}</p>
                <p className="text-sm font-black text-emerald-600">{formatPrice(item.price)}</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full mt-1 text-xs gap-1"
                  onClick={() => setPayItem({ name: item.name, price: item.price })}
                >
                  <ShoppingCart className="h-3 w-3" />
                  Купить
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 text-center">
          <p className="text-slate-500 text-sm">
            Есть вопросы по тарифам?{" "}
            <a href="https://wa.me/79280000000" className="text-emerald-600 font-semibold hover:underline">
              Напишите нам в WhatsApp
            </a>
          </p>
        </div>
      </div>

      {payItem && (
        <PaymentModal item={payItem} onClose={() => setPayItem(null)} />
      )}
    </>
  );
}
