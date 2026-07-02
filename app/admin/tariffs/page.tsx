"use client";

import { useState } from "react";
import { CreditCard, Zap, Star, Crown, CheckCircle2, X, Plus, Trash2 } from "lucide-react";

const DEFAULT_TARIFFS = [
  {
    id: "free", name: "FREE", icon: "CreditCard", color: "bg-slate-100 text-slate-600 border-slate-200",
    price: 0, period: "бесплатно",
    features: ["Базовый профиль", "До 2 фото работ", "Отображение в каталоге"],
    active: true,
  },
  {
    id: "start", name: "START", icon: "Zap", color: "bg-blue-100 text-blue-700 border-blue-200",
    price: 490, period: "в месяц",
    features: ["Всё из FREE", "До 5 фото работ", "Приоритет в поиске"],
    active: true,
  },
  {
    id: "pro", name: "PRO", icon: "Star", color: "bg-purple-100 text-purple-700 border-purple-200",
    price: 990, period: "в месяц",
    features: ["Всё из START", "До 20 фото", "Бейдж PRO", "Расширенная статистика", "Блок 'Проверенные мастера'"],
    active: true,
  },
  {
    id: "top", name: "TOP", icon: "Crown", color: "bg-yellow-100 text-yellow-700 border-yellow-200",
    price: 1990, period: "в месяц",
    features: ["Всё из PRO", "Позиция №1 в каталоге", "Бейдж TOP", "Поддержка 24/7"],
    active: true,
  },
];

const ICONS: Record<string, React.ElementType> = { CreditCard, Zap, Star, Crown };

const STORAGE_KEY = "dagmaster_tariffs";

function loadTariffs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_TARIFFS;
  } catch {
    return DEFAULT_TARIFFS;
  }
}

function saveTariffs(tariffs: typeof DEFAULT_TARIFFS) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tariffs));
}

function toast(msg: string) {
  const el = document.createElement("div");
  el.className = "fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg bg-emerald-600 text-white";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

type Tariff = typeof DEFAULT_TARIFFS[0];

function EditModal({ tariff, onSave, onClose }: { tariff: Tariff; onSave: (t: Tariff) => void; onClose: () => void }) {
  const [name, setName] = useState(tariff.name);
  const [price, setPrice] = useState(String(tariff.price));
  const [period, setPeriod] = useState(tariff.period);
  const [features, setFeatures] = useState<string[]>([...tariff.features]);
  const [newFeature, setNewFeature] = useState("");

  function addFeature() {
    if (!newFeature.trim()) return;
    setFeatures((prev) => [...prev, newFeature.trim()]);
    setNewFeature("");
  }

  function removeFeature(i: number) {
    setFeatures((prev) => prev.filter((_, idx) => idx !== i));
  }

  function handleSave() {
    const p = parseInt(price, 10);
    if (isNaN(p) || p < 0) { alert("Введите корректную цену"); return; }
    onSave({ ...tariff, name: name.trim() || tariff.name, price: p, period, features });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Редактировать тариф {tariff.name}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase">Название</label>
            <input value={name} onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Цена (₽)</label>
              <input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Период</label>
              <input value={period} onChange={(e) => setPeriod(e.target.value)}
                className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase mb-2 block">Возможности</label>
            <div className="space-y-1.5 mb-2">
              {features.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm bg-slate-50 rounded-lg px-3 py-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="flex-1">{f}</span>
                  <button onClick={() => removeFeature(i)} className="text-slate-400 hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newFeature} onChange={(e) => setNewFeature(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addFeature()}
                placeholder="Добавить возможность..."
                className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-emerald-500" />
              <button onClick={addFeature} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2 p-5 border-t border-slate-100">
          <button onClick={onClose} className="flex-1 py-2 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
            Отмена
          </button>
          <button onClick={handleSave} className="flex-1 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium">
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TariffsPage() {
  const [tariffs, setTariffs] = useState<Tariff[]>(() => {
    if (typeof window !== "undefined") return loadTariffs();
    return DEFAULT_TARIFFS;
  });
  const [editing, setEditing] = useState<Tariff | null>(null);

  function toggle(id: string) {
    const updated = tariffs.map((x) => x.id === id ? { ...x, active: !x.active } : x);
    setTariffs(updated);
    saveTariffs(updated);
    const t = tariffs.find((x) => x.id === id);
    toast(`Тариф ${t?.name} ${t?.active ? "отключён" : "включён"}`);
  }

  function handleSave(updated: Tariff) {
    const newTariffs = tariffs.map((x) => x.id === updated.id ? updated : x);
    setTariffs(newTariffs);
    saveTariffs(newTariffs);
    setEditing(null);
    toast(`Тариф ${updated.name} сохранён`);
  }

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Тарифы и продвижение</h2>
        <p className="text-sm text-slate-500 mt-0.5">Управление тарифами для мастеров</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
        Тарифы для мастеров устанавливаются вручную администратором. Управляйте тарифом конкретного мастера в разделе
        <a href="/admin/masters" className="font-semibold underline ml-1">Мастера</a>.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tariffs.map((t) => {
          const Icon = ICONS[t.icon] ?? CreditCard;
          return (
            <div key={t.id} className={`bg-white rounded-xl border-2 ${t.color} p-5 space-y-4`}>
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${t.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <button
                  onClick={() => toggle(t.id)}
                  className={`relative w-9 h-5 rounded-full transition-colors ${t.active ? "bg-emerald-500" : "bg-slate-200"}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${t.active ? "translate-x-4" : ""}`} />
                </button>
              </div>
              <div>
                <p className="text-xl font-black text-slate-900">{t.name}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {t.price === 0 ? "0 ₽" : `${t.price.toLocaleString("ru-RU")} ₽`}
                  <span className="text-sm font-normal text-slate-400 ml-1">{t.period}</span>
                </p>
              </div>
              <ul className="space-y-1.5">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-slate-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setEditing(t)}
                className="w-full py-1.5 text-xs font-medium border border-current rounded-lg hover:opacity-80 transition-opacity"
              >
                Редактировать
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-4">Мастера с активными тарифами</h3>
        <p className="text-sm text-slate-500">
          Для управления тарифом конкретного мастера перейдите в раздел{" "}
          <a href="/admin/masters" className="text-emerald-600 font-medium hover:underline">Мастера</a>{" "}
          и используйте выпадающий список тарифа в таблице.
        </p>
      </div>

      {editing && (
        <EditModal tariff={editing} onSave={handleSave} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
