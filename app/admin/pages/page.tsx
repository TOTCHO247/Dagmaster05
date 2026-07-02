"use client";

import { useEffect, useState, useCallback } from "react";
import { FileText, Pencil, RefreshCw, X, Check, Eye, EyeOff } from "lucide-react";

type Page = { id: string; slug: string; title: string; content?: string; seoTitle?: string | null; seoDescription?: string | null; isPublished: boolean; updatedAt: string };

const BUILTIN_PAGES = [
  { slug: "about", title: "О проекте", path: "/about" },
  { slug: "contacts", title: "Контакты", path: "/contacts" },
  { slug: "help", title: "Помощь", path: "/help" },
  { slug: "privacy", title: "Политика конфиденциальности", path: "/privacy" },
  { slug: "terms", title: "Пользовательское соглашение", path: "/terms" },
  { slug: "personal-data", title: "Согласие на обработку персональных данных", path: "/personal-data" },
  { slug: "safety", title: "Правила безопасности", path: "/safety" },
];

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export default function PagesPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [editing, setEditing] = useState<Page | null>(null);
  const [loading, setLoading] = useState(false);

  function seedMock() {
    setPages(BUILTIN_PAGES.map((p, i) => ({
      id: String(i + 1),
      slug: p.slug,
      title: p.title,
      content: "",
      seoTitle: null,
      seoDescription: null,
      isPublished: true,
      updatedAt: new Date().toISOString(),
    })));
  }

  useEffect(() => { seedMock(); }, []);

  function startEdit(p: Page) {
    setEditing({ ...p });
  }

  async function save() {
    if (!editing) return;
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 500)); // simulated save
      setPages((prev) => prev.map((p) => p.id === editing.id ? { ...editing, updatedAt: new Date().toISOString() } : p));
      toast("Страница сохранена");
      setEditing(null);
    } catch {
      toast("Ошибка сохранения", "error");
    } finally {
      setLoading(false);
    }
  }

  function togglePublish(id: string) {
    setPages((prev) => prev.map((p) => p.id === id ? { ...p, isPublished: !p.isPublished } : p));
    const p = pages.find((p) => p.id === id);
    toast(p?.isPublished ? "Страница скрыта" : "Страница опубликована");
  }

  if (editing) {
    return (
      <div className="p-6 max-w-[900px] mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => setEditing(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="w-4 h-4" />
          </button>
          <h2 className="text-xl font-bold text-slate-900">Редактировать: {editing.title}</h2>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">Заголовок страницы</label>
              <input value={editing.title} onChange={(e) => setEditing((p) => p ? { ...p, title: e.target.value } : p)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">Slug (URL)</label>
              <input value={editing.slug} readOnly
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-500 font-mono" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">SEO Title</label>
              <input value={editing.seoTitle ?? ""} onChange={(e) => setEditing((p) => p ? { ...p, seoTitle: e.target.value } : p)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400"
                placeholder="Заголовок для поисковиков" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">SEO Description</label>
              <textarea value={editing.seoDescription ?? ""} onChange={(e) => setEditing((p) => p ? { ...p, seoDescription: e.target.value } : p)}
                rows={2} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 resize-none"
                placeholder="Описание для поисковиков" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">Содержимое страницы</label>
              <textarea value={editing.content ?? ""} onChange={(e) => setEditing((p) => p ? { ...p, content: e.target.value } : p)}
                rows={12} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 resize-none font-mono" />
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button onClick={save} disabled={loading}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
              <Check className="w-4 h-4" />{loading ? "Сохранение..." : "Сохранить"}
            </button>
            <button onClick={() => setEditing(null)}
              className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium rounded-lg">
              Отмена
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Страницы сайта</h2>
        <p className="text-sm text-slate-500 mt-0.5">Редактирование текстовых страниц сервиса</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Страница</th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Slug</th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Статус</th>
              <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {pages.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <p className="font-medium text-slate-900">{p.title}</p>
                  </div>
                </td>
                <td className="py-3 px-4 hidden md:table-cell">
                  <code className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">/{p.slug}</code>
                </td>
                <td className="py-3 px-4">
                  <button onClick={() => togglePublish(p.id)} className="flex items-center gap-1.5">
                    {p.isPublished
                      ? <span className="text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1"><Eye className="w-3 h-3" />Опубликована</span>
                      : <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full flex items-center gap-1"><EyeOff className="w-3 h-3" />Черновик</span>}
                  </button>
                </td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => startEdit(p)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors ml-auto">
                    <Pencil className="w-3.5 h-3.5" />Редактировать
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
