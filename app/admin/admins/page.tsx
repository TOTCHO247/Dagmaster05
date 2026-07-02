"use client";

import { useState } from "react";
import { Shield, Plus, Pencil, ToggleRight, ToggleLeft, Crown } from "lucide-react";

const ROLES = [
  { id: "super_admin", label: "Супер-администратор", desc: "Полный доступ ко всему", color: "bg-red-100 text-red-700" },
  { id: "admin", label: "Администратор", desc: "Управление сайтом", color: "bg-purple-100 text-purple-700" },
  { id: "moderator", label: "Модератор", desc: "Заявки, отзывы, жалобы", color: "bg-blue-100 text-blue-700" },
  { id: "support", label: "Поддержка", desc: "Заявки и обращения", color: "bg-emerald-100 text-emerald-700" },
];

const MOCK_ADMINS = [
  { id: "a1", name: "Главный администратор", email: "admin@dagmaster05.ru", role: "super_admin", isActive: true, createdAt: "2024-01-01" },
  { id: "a2", name: "Модератор", email: "moder@dagmaster05.ru", role: "moderator", isActive: true, createdAt: "2024-02-15" },
];

function toast(msg: string) {
  const el = document.createElement("div");
  el.className = "fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg bg-emerald-600 text-white";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export default function AdminsPage() {
  const [admins, setAdmins] = useState(MOCK_ADMINS);

  function toggleActive(id: string) {
    setAdmins((prev) => prev.map((a) => a.id === id ? { ...a, isActive: !a.isActive } : a));
    const a = admins.find((a) => a.id === id);
    toast(a?.isActive ? "Администратор заблокирован" : "Администратор активирован");
  }

  const roleInfo = (roleId: string) => ROLES.find((r) => r.id === roleId);

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Администраторы</h2>
          <p className="text-sm text-slate-500 mt-0.5">Управление доступом к панели администратора</p>
        </div>
        <button onClick={() => toast("Создание администратора — в разработке")}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg">
          <Plus className="w-4 h-4" />Добавить
        </button>
      </div>

      {/* Roles reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ROLES.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-3.5">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.color}`}>{r.label}</span>
            <p className="text-xs text-slate-500 mt-2">{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Admins table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Администратор</th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Email</th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Роль</th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Статус</th>
              <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {admins.map((a) => {
              const role = roleInfo(a.role);
              return (
                <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0">
                        {a.role === "super_admin" ? <Crown className="w-4 h-4" /> : a.name.charAt(0)}
                      </div>
                      <p className="font-medium text-slate-900">{a.name}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 hidden md:table-cell text-slate-500 text-sm">{a.email}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${role?.color ?? "bg-slate-100 text-slate-600"}`}>
                      {role?.label ?? a.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button onClick={() => a.role !== "super_admin" && toggleActive(a.id)} disabled={a.role === "super_admin"}
                      className="flex items-center gap-1.5 transition-colors disabled:cursor-default">
                      {a.isActive
                        ? <span className="flex items-center gap-1 text-xs font-medium text-emerald-700"><ToggleRight className="w-4 h-4 text-emerald-500" />Активен</span>
                        : <span className="flex items-center gap-1 text-xs font-medium text-slate-500"><ToggleLeft className="w-4 h-4" />Заблокирован</span>}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => toast(`Редактирование ${a.name} — в разработке`)}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
