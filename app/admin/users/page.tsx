"use client";

import { useState, useEffect } from "react";
import { Search, Shield, User, Briefcase, Trash2, RefreshCw } from "lucide-react";

type AppUser = {
  id: string;
  name: string;
  email: string;
  city: string | null;
  role: "customer" | "master";
  createdAt: string;
};

const ROLE_LABELS: Record<string, string> = { customer: "Заказчик", master: "Мастер", admin: "Администратор" };
const ROLE_COLORS: Record<string, string> = {
  customer: "bg-blue-100 text-blue-700",
  master: "bg-emerald-100 text-emerald-700",
  admin: "bg-purple-100 text-purple-700",
};
const ROLE_ICONS: Record<string, React.ElementType> = { customer: User, master: Briefcase, admin: Shield };

function toast(msg: string, error = false) {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg ${error ? "bg-red-600" : "bg-emerald-600"} text-white`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export default function UsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      setUsers(data.users ?? []);
    } catch {
      toast("Ошибка загрузки", true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function deleteUser(id: string, name: string) {
    if (!confirm(`Удалить пользователя «${name}»? Это действие необратимо.`)) return;
    try {
      await fetch("/api/admin/users", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      setUsers((prev) => prev.filter((u) => u.id !== id));
      toast(`Пользователь «${name}» удалён`);
    } catch {
      toast("Ошибка удаления", true);
    }
  }

  const filtered = users.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Пользователи</h2>
          <p className="text-sm text-slate-500 mt-0.5">Зарегистрированные пользователи сервиса</p>
        </div>
        <button onClick={load} className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
        <Search className="w-4 h-4 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по имени или email..."
          className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400" />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">Загрузка...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">
            {users.length === 0 ? "Нет зарегистрированных пользователей" : "Не найдено"}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Пользователь</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Город</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Роль</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Дата регистрации</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((u) => {
                const Icon = ROLE_ICONS[u.role] ?? User;
                return (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold shrink-0">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-slate-600">{u.city ?? "—"}</td>
                    <td className="py-3 px-4">
                      <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full w-fit ${ROLE_COLORS[u.role]}`}>
                        <Icon className="w-3 h-3" />{ROLE_LABELS[u.role]}
                      </span>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell text-slate-500 text-xs">
                      {new Date(u.createdAt).toLocaleDateString("ru-RU")}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => deleteUser(u.id, u.name)}
                        className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1 ml-auto">
                        <Trash2 className="w-3.5 h-3.5" /> Удалить
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <p className="text-xs text-slate-400">Всего пользователей: {users.length}</p>
    </div>
  );
}
