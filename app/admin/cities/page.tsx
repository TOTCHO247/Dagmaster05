"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, RefreshCw, X, Check, ToggleLeft, ToggleRight, MapPin } from "lucide-react";

type City = { id: string; name: string; slug: string; isActive: boolean; seoTitle?: string | null; seoDescription?: string | null; masterCount: number; requestCount: number; createdAt: string };

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg
    ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

const emptyForm = () => ({ id: "", name: "", slug: "", isActive: true, seoTitle: "", seoDescription: "" });

export default function CitiesPage() {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<City | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cities");
      const json = await res.json();
      setCities(json.data ?? []);
    } catch {
      toast("Ошибка загрузки", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  function slugify(str: string) {
    return str.toLowerCase()
      .replace(/[а-яё]/g, (c) => ({а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",й:"j",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"ts",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya"}[c] ?? c))
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  async function save() {
    if (!form.name || !form.slug) { toast("Заполните название и slug", "error"); return; }
    setSaving(true);
    try {
      const isNew = !editing;
      const id = editing ? editing.id : crypto.randomUUID();
      await fetch("/api/admin/cities", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id }),
      });
      toast(isNew ? "Город добавлен" : "Город обновлён");
      setEditing(null); setAdding(false); setForm(emptyForm());
      await fetchData();
    } catch {
      toast("Ошибка сохранения", "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(city: City) {
    try {
      await fetch("/api/admin/cities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: city.id, isActive: !city.isActive }),
      });
      toast(city.isActive ? "Город скрыт" : "Город активирован");
      setCities((prev) => prev.map((c) => c.id === city.id ? { ...c, isActive: !c.isActive } : c));
    } catch {
      toast("Ошибка", "error");
    }
  }

  async function deleteCity(id: string, name: string) {
    if (!confirm(`Удалить город «${name}»?`)) return;
    try {
      await fetch(`/api/admin/cities?id=${id}`, { method: "DELETE" });
      toast("Город удалён");
      setCities((prev) => prev.filter((c) => c.id !== id));
    } catch {
      toast("Ошибка удаления", "error");
    }
  }

  const formPanel = (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-slate-900">{adding ? "Новый город" : "Редактировать город"}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Название *</label>
          <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400" placeholder="Дербент" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Slug *</label>
          <input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 font-mono" placeholder="derbent" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1.5">SEO Title</label>
          <input value={form.seoTitle} onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400"
            placeholder="Мастера в Дербенте — Мастер 05" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1.5">SEO Description</label>
          <textarea value={form.seoDescription} onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
            rows={2} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 resize-none"
            placeholder="Найдите проверенного мастера в Дербенте" />
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            className="w-4 h-4 rounded border-slate-300 text-emerald-600" />
          <label htmlFor="isActive" className="text-sm text-slate-700">Активен (виден на сайте)</label>
        </div>
      </div>
      <div className="flex items-center gap-3 pt-2">
        <button onClick={save} disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
          <Check className="w-4 h-4" />{saving ? "Сохранение..." : "Сохранить"}
        </button>
        <button onClick={() => { setEditing(null); setAdding(false); setForm(emptyForm()); }}
          className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium rounded-lg">
          <X className="w-4 h-4" />Отмена
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Города</h2>
          <p className="text-sm text-slate-500 mt-0.5">Управление городами сервиса</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"><RefreshCw className="w-4 h-4" /></button>
          <button onClick={() => { setEditing(null); setAdding(true); setForm(emptyForm()); }}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg">
            <Plus className="w-4 h-4" />Добавить город
          </button>
        </div>
      </div>

      {(adding || editing) && formPanel}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse flex items-center gap-4">
              <div className="w-9 h-9 rounded-lg bg-slate-200" />
              <div className="flex-1 space-y-2"><div className="h-4 w-28 bg-slate-200 rounded" /><div className="h-3 w-20 bg-slate-100 rounded" /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Город</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Slug</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Мастеров</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Заявок</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Статус</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {cities.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-slate-400">Городов нет</td></tr>
              ) : cities.map((c) => (
                <tr key={c.id} className={`hover:bg-slate-50 transition-colors ${!c.isActive ? "opacity-60" : ""}`}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-slate-500" />
                      </div>
                      <p className="font-medium text-slate-900">{c.name}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 hidden md:table-cell">
                    <code className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{c.slug}</code>
                  </td>
                  <td className="py-3 px-4 hidden lg:table-cell text-slate-600">{c.masterCount}</td>
                  <td className="py-3 px-4 hidden lg:table-cell text-slate-600">{c.requestCount}</td>
                  <td className="py-3 px-4">
                    <button onClick={() => toggleActive(c)} className="flex items-center gap-1.5 text-sm transition-colors">
                      {c.isActive
                        ? <><ToggleRight className="w-5 h-5 text-emerald-500" /><span className="text-emerald-600 font-medium">Активен</span></>
                        : <><ToggleLeft className="w-5 h-5 text-slate-400" /><span className="text-slate-500">Скрыт</span></>}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setAdding(false); setEditing(c); setForm({ id: c.id, name: c.name, slug: c.slug, isActive: c.isActive, seoTitle: c.seoTitle ?? "", seoDescription: c.seoDescription ?? "" }); }}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteCity(c.id, c.name)}
                        className="p-1.5 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
