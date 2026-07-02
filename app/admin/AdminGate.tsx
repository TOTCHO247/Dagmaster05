"use client";

import { useState, useEffect, type ReactNode } from "react";
import { Shield, Eye, EyeOff, Lock } from "lucide-react";

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD ?? "master05admin";
const SESSION_KEY = "dagmaster_admin_auth";

export function AdminGate({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") setAuthenticated(true);
    setReady(true);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, "1");
      setAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPassword("");
    }
  };

  if (!ready) {
    return (
      <div className="fixed inset-0 z-[60] bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="fixed inset-0 z-[60] bg-slate-50 flex items-center justify-center px-4">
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
                <div className={`flex items-center gap-2 border rounded-xl px-3 py-2.5 transition-colors ${
                  error ? "border-red-300 bg-red-50" : "border-slate-200 bg-white focus-within:border-emerald-400"
                }`}>
                  <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(false); }}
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
                {error && <p className="text-xs text-red-500 mt-1.5">Неверный пароль. Попробуйте ещё раз.</p>}
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
              >
                Войти в панель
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

  return (
    <div className="fixed inset-0 z-[60] bg-slate-50 overflow-hidden flex">
      {children}
    </div>
  );
}
