"use client";

import { useState } from "react";
import { Image, Plus, ToggleRight, ToggleLeft, Trash2, Eye } from "lucide-react";

const MOCK_BANNERS = [
  { id: "b1", name: "Главный баннер", title: "Найди мастера за 5 минут", text: "Более 100 проверенных мастеров в Дагестане", link: "/masters", placement: "home", isActive: true, impressions: 1240, clicks: 89 },
  { id: "b2", name: "Баннер каталога", title: "Оставь заявку — мастера сами предложат цену", text: null, link: "/create-request", placement: "catalog", isActive: false, impressions: 340, clicks: 28 },
];

const PLACEMENT_LABELS: Record<string, string> = {
  home: "Главная страница",
  catalog: "Каталог мастеров",
  category: "Страница категории",
  city: "Страница города",
  master_profile: "Профиль мастера",
};

function toast(msg: string) {
  const el = document.createElement("div");
  el.className = "fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg bg-emerald-600 text-white";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export default function BannersPage() {
  const [banners, setBanners] = useState(MOCK_BANNERS);

  function toggle(id: string) {
    setBanners((prev) => prev.map((b) => b.id === id ? { ...b, isActive: !b.isActive } : b));
    const b = banners.find((b) => b.id === id);
    toast(b?.isActive ? "Баннер отключён" : "Баннер активирован");
  }

  function deleteBanner(id: string, name: string) {
    if (!confirm(`Удалить баннер «${name}»?`)) return;
    setBanners((prev) => prev.filter((b) => b.id !== id));
    toast("Баннер удалён");
  }

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Реклама / Баннеры</h2>
          <p className="text-sm text-slate-500 mt-0.5">Управление рекламными баннерами сайта</p>
        </div>
        <button onClick={() => toast("Создание баннера — в разработке")}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg">
          <Plus className="w-4 h-4" />Добавить баннер
        </button>
      </div>

      {banners.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <Image className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">Баннеров нет</p>
        </div>
      ) : (
        <div className="space-y-4">
          {banners.map((b) => (
            <div key={b.id} className={`bg-white rounded-xl border border-slate-200 p-5 ${!b.isActive ? "opacity-60" : ""}`}>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                  <Image className="w-6 h-6 text-slate-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-slate-900">{b.name}</p>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{PLACEMENT_LABELS[b.placement]}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${b.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
                      {b.isActive ? "Активен" : "Выключен"}
                    </span>
                  </div>
                  {b.title && <p className="text-sm text-slate-700 mt-1 font-medium">{b.title}</p>}
                  {b.text && <p className="text-sm text-slate-500 mt-0.5">{b.text}</p>}
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                    <span>Показов: <span className="font-medium text-slate-600">{b.impressions.toLocaleString("ru-RU")}</span></span>
                    <span>Кликов: <span className="font-medium text-slate-600">{b.clicks}</span></span>
                    {b.impressions > 0 && <span>CTR: <span className="font-medium text-slate-600">{((b.clicks / b.impressions) * 100).toFixed(1)}%</span></span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => toggle(b.id)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors" title={b.isActive ? "Выключить" : "Включить"}>
                    {b.isActive ? <ToggleRight className="w-5 h-5 text-emerald-500" /> : <ToggleLeft className="w-5 h-5" />}
                  </button>
                  <button onClick={() => toast("Редактирование баннера — в разработке")} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteBanner(b.id, b.name)} className="p-1.5 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
