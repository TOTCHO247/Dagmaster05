"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, RefreshCw, X, Check, ToggleLeft, ToggleRight } from "lucide-react";
import type { Category } from "@/types";

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg
    ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

type EditForm = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  color: string;
  priceFrom: number;
};

const emptyForm = (): EditForm => ({ id: "", name: "", slug: "", icon: "Wrench", description: "", color: "bg-slate-100 text-slate-700", priceFrom: 0 });

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EditForm | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<EditForm>(emptyForm());
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      const json = await res.json();
      setCategories(json.data ?? []);
    } catch {
      toast("Ошибка загрузки", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  function slugify(str: string) {
    return str.toLowerCase()
      .replace(/[а-яё]/g, (c) => ({
        а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",й:"j",к:"k",л:"l",
        м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"ts",ч:"ch",ш:"sh",
        щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya",
      }[c] ?? c))
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  async function save() {
    if (!form.name || !form.slug) { toast("Заполните название и slug", "error"); return; }
    setSaving(true);
    try {
      const isNew = !editing;
      const id = editing ? editing.id : crypto.randomUUID();
      const method = isNew ? "POST" : "PATCH";
      await fetch("/api/admin/categories", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id }),
      });
      toast(isNew ? "Категория создана" : "Категория обновлена");
      setEditing(null);
      setAdding(false);
      setForm(emptyForm());
      await fetchData();
    } catch {
      toast("Ошибка сохранения", "error");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(id: string, name: string) {
    if (!confirm(`Удалить категорию «${name}»?`)) return;
    try {
      await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
      toast("Категория удалена");
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch {
      toast("Ошибка удаления", "error");
    }
  }

  function startEdit(c: Category) {
    setAdding(false);
    setEditing({ id: c.id, name: c.name, slug: c.slug, icon: c.icon, description: c.description, color: c.color, priceFrom: c.priceFrom });
    setForm({ id: c.id, name: c.name, slug: c.slug, icon: c.icon, description: c.description, color: c.color, priceFrom: c.priceFrom });
  }

  function startAdd() {
    setEditing(null);
    setAdding(true);
    setForm(emptyForm());
  }

  const formPanel = (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-slate-900">{adding ? "Новая категория" : "Редактировать категорию"}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Название *</label>
          <input value={form.name} onChange={(e) => {
            const name = e.target.value;
            setForm((f) => ({ ...f, name, slug: slugify(name) }));
          }}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400"
            placeholder="Электрик" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Slug (URL) *</label>
          <input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 font-mono"
            placeholder="elektrik" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Иконка (Lucide)</label>
          <input value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400"
            placeholder="Zap" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Цена от (₽)</label>
          <input type="number" value={form.priceFrom} onChange={(e) => setForm((f) => ({ ...f, priceFrom: Number(e.target.value) }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400"
            placeholder="500" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Описание</label>
          <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={2} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 resize-none"
            placeholder="Описание категории для сайта" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1.5">CSS-класс цвета (Tailwind)</label>
          <input value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 font-mono"
            placeholder="bg-blue-100 text-blue-700" />
        </div>
      </div>
      <div className="flex items-center gap-3 pt-2">
        <button onClick={save} disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
          <Check className="w-4 h-4" />
          {saving ? "Сохранение..." : "Сохранить"}
        </button>
        <button onClick={() => { setEditing(null); setAdding(false); setForm(emptyForm()); }}
          className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium rounded-lg">
          <X className="w-4 h-4" />
          Отмена
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Категории услуг</h2>
          <p className="text-sm text-slate-500 mt-0.5">Управление категориями мастеров и услуг</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={startAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg">
            <Plus className="w-4 h-4" />
            Добавить категорию
          </button>
        </div>
      </div>

      {(adding || editing) && formPanel}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 bg-slate-200 rounded" />
                <div className="h-3 w-24 bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Категория</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Slug</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Мастеров</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Цена от</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {categories.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">Категорий нет</td></tr>
              ) : categories.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg font-semibold ${c.color || "bg-slate-100 text-slate-600"}`}>
                        {c.icon?.charAt(0) ?? "?"}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{c.name}</p>
                        {c.description && <p className="text-xs text-slate-400 truncate max-w-[200px]">{c.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 hidden md:table-cell">
                    <code className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{c.slug}</code>
                  </td>
                  <td className="py-3 px-4 hidden lg:table-cell text-slate-600">{c.masterCount}</td>
                  <td className="py-3 px-4 hidden lg:table-cell text-slate-600">
                    {c.priceFrom ? `от ${c.priceFrom.toLocaleString("ru-RU")} ₽` : "—"}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => startEdit(c)}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors" title="Редактировать">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteCategory(c.id, c.name)}
                        className="p-1.5 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors" title="Удалить">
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
