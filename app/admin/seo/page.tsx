"use client";

import { useState } from "react";
import { Search, Save, Info } from "lucide-react";

const SEO_SECTIONS = [
  {
    id: "home", title: "Главная страница", path: "/",
    titleVal: "Мастер 05 — проверенные мастера в Дагестане",
    descriptionVal: "Найдите проверенного мастера в Дагестане за пару минут. Электрик, сантехник, ремонт квартир. Оставьте заявку бесплатно.",
    h1Val: "Проверенные мастера в Дагестане",
  },
  {
    id: "masters", title: "Каталог мастеров", path: "/masters",
    titleVal: "Мастера в Дагестане — каталог специалистов | Мастер 05",
    descriptionVal: "Более 100 проверенных мастеров в Дагестане. Электрики, сантехники, строители. Выберите мастера и свяжитесь напрямую.",
    h1Val: "Мастера в Дагестане",
  },
  {
    id: "categories", title: "Категории услуг", path: "/categories",
    titleVal: "Категории услуг — Мастер 05",
    descriptionVal: "Все виды услуг мастеров в Дагестане: электрика, сантехника, ремонт, грузчики и другое.",
    h1Val: "Все услуги мастеров",
  },
];

const TEMPLATES = [
  { id: "t1", label: "Мастер по категории в городе", template: "Мастера {category} в {city} — Мастер 05" },
  { id: "t2", label: "Найти мастера в городе", template: "Найти мастера в {city} — Мастер 05" },
  { id: "t3", label: "Категория в Дагестане", template: "{category} в Дагестане — проверенные мастера" },
];

function toast(msg: string) {
  const el = document.createElement("div");
  el.className = "fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg bg-emerald-600 text-white";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export default function SeoPage() {
  const [sections, setSections] = useState(SEO_SECTIONS);

  function update(id: string, field: string, value: string) {
    setSections((prev) => prev.map((s) => s.id === id ? { ...s, [field]: value } : s));
  }

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">SEO</h2>
          <p className="text-sm text-slate-500 mt-0.5">Управление мета-тегами и заголовками страниц</p>
        </div>
        <button onClick={() => toast("Настройки SEO сохранены")}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg">
          <Save className="w-4 h-4" />Сохранить
        </button>
      </div>

      {/* Templates */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-2 mb-3">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-sm font-semibold text-blue-800">Автоматические SEO-шаблоны</p>
        </div>
        <div className="space-y-2">
          {TEMPLATES.map((t) => (
            <div key={t.id} className="flex items-center gap-3 bg-white rounded-lg px-3 py-2.5 border border-blue-100">
              <div className="flex-1">
                <p className="text-xs text-blue-600 font-medium">{t.label}</p>
                <p className="text-sm text-slate-700 font-mono mt-0.5">{t.template}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-blue-600 mt-3">Шаблоны применяются автоматически к страницам категорий и городов.</p>
      </div>

      {/* Pages SEO */}
      <div className="space-y-4">
        {sections.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
              <code className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">{s.path}</code>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">SEO Title (до 70 символов)</label>
                <input value={s.titleVal} onChange={(e) => update(s.id, "titleVal", e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400" />
                <p className="text-xs text-slate-400 mt-1">{s.titleVal.length}/70 символов</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">Meta Description (до 160 символов)</label>
                <textarea value={s.descriptionVal} onChange={(e) => update(s.id, "descriptionVal", e.target.value)}
                  rows={2} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 resize-none" />
                <p className="text-xs text-slate-400 mt-1">{s.descriptionVal.length}/160 символов</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">H1 заголовок</label>
                <input value={s.h1Val} onChange={(e) => update(s.id, "h1Val", e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
