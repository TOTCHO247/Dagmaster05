"use client";

import { useEffect, useState, useCallback } from "react";
import { ScrollText, RefreshCw, Info, AlertTriangle, XCircle, Search } from "lucide-react";

type Log = { id: number; adminName?: string; action: string; targetType?: string; targetId?: string; description?: string; level: string; createdAt: string };

const LEVEL_COLORS: Record<string, string> = {
  info: "bg-blue-100 text-blue-700",
  warning: "bg-amber-100 text-amber-700",
  error: "bg-red-100 text-red-700",
};
const LEVEL_LABELS: Record<string, string> = { info: "Инфо", warning: "Предупреждение", error: "Ошибка" };
const LEVEL_ICONS: Record<string, React.ElementType> = { info: Info, warning: AlertTriangle, error: XCircle };

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 60) return `${min} мин назад`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} ч назад`;
  return `${Math.floor(hrs / 24)} дн назад`;
}

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/logs");
      const json = await res.json();
      setLogs(json.data ?? []);
    } catch {
      // mock data from API
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = logs.filter((l) => {
    if (levelFilter && l.level !== levelFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return l.action.toLowerCase().includes(q) || (l.description ?? "").toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="p-6 max-w-[1100px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Логи системы</h2>
          <p className="text-sm text-slate-500 mt-0.5">Журнал действий администраторов и системных событий</p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <RefreshCw className="w-4 h-4" />Обновить
        </button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по действию или описанию..."
            className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400" />
        </div>
        <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
          <option value="">Все уровни</option>
          <option value="info">Инфо</option>
          <option value="warning">Предупреждение</option>
          <option value="error">Ошибка</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Уровень</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Действие</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Описание</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Администратор</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Время</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3 px-4"><div className="h-5 w-20 bg-slate-200 rounded-full" /></td>
                    <td className="py-3 px-4"><div className="h-4 w-32 bg-slate-200 rounded" /></td>
                    <td className="py-3 px-4 hidden md:table-cell"><div className="h-4 w-60 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4 hidden lg:table-cell"><div className="h-4 w-24 bg-slate-100 rounded" /></td>
                    <td className="py-3 px-4"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">Логов нет</td></tr>
              ) : (
                filtered.map((l) => {
                  const Icon = LEVEL_ICONS[l.level] ?? Info;
                  return (
                    <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <span className={`flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full w-fit ${LEVEL_COLORS[l.level]}`}>
                          <Icon className="w-3 h-3" />
                          {LEVEL_LABELS[l.level]}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <code className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-700">{l.action}</code>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell text-sm text-slate-600 max-w-xs truncate">
                        {l.description ?? "—"}
                      </td>
                      <td className="py-3 px-4 hidden lg:table-cell text-sm text-slate-500">
                        {l.adminName ?? "Система"}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400 whitespace-nowrap">
                        {timeAgo(l.createdAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
