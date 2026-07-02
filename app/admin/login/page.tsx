"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        setError(true);
        setPassword("");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-xs">
        <div className="text-center mb-6">
          <div className="h-16 w-16 rounded-2xl bg-slate-900 flex items-center justify-center mx-auto mb-3 shadow-lg">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Панель администратора</h1>
          <p className="text-slate-500 text-sm mt-1">Dagmaster05 — вход для администраторов</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Пароль</label>
              <div
                className={`flex items-center gap-2 border rounded-xl px-3 py-2.5 transition-colors ${
                  error
                    ? "border-red-300 bg-red-50"
                    : "border-slate-200 bg-white focus-within:border-emerald-400"
                }`}
              >
                <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(false);
                  }}
                  placeholder="Введите пароль"
                  className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {error && (
                <p className="text-xs text-red-500 mt-1.5">Неверный пароль. Попробуйте ещё раз.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
            >
              {loading ? "Проверка..." : "Войти в панель"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-400 mt-4">
          Доступ только для администраторов сервиса
        </p>
      </div>
    </div>
  );
}
