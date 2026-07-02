"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Shield, Wrench, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<"customer" | "master">("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      e.email = "Введите корректный e-mail";
    }
    if (!password || password.length < 6) {
      e.password = "Пароль должен быть не менее 6 символов";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    const name = email.split("@")[0];
    localStorage.setItem("dagmaster_user", JSON.stringify({ email, name, role }));

    setLoading(false);
    router.push(role === "master" ? "/dashboard/master" : "/dashboard/customer");
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="h-16 w-16 rounded-2xl bg-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-200">
            <Wrench className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Мастер 05</h1>
          <p className="text-slate-500 text-sm mt-1">Войдите в личный кабинет</p>
        </div>

        {/* Role toggle */}
        <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
          {(["customer", "master"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                role === r ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"
              }`}
            >
              {r === "customer" ? "Заказчик" : "Мастер"}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 text-center mb-4">
            Войти как {role === "customer" ? "заказчик" : "мастер"}
          </h2>

          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
              <div className={`flex items-center gap-2 border rounded-xl px-3 py-2.5 bg-white transition-colors ${
                errors.email ? "border-red-300" : "border-slate-200 focus-within:border-slate-300"
              }`}>
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: undefined })); }}
                  placeholder="example@mail.ru"
                  className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Пароль</label>
              <div className={`flex items-center gap-2 border rounded-xl px-3 py-2.5 bg-white transition-colors ${
                errors.password ? "border-red-300" : "border-slate-200 focus-within:border-slate-300"
              }`}>
                <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors((prev) => ({ ...prev, password: undefined })); }}
                  placeholder="Минимум 6 символов"
                  className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>

            {errors.general && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                {errors.general}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "Вход..." : "Войти"}
            </Button>
          </form>
        </div>

        <div className="mt-4 text-center">
          <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            Ваши данные в безопасности
          </p>
        </div>

        <div className="mt-4 text-center">
          <p className="text-sm text-slate-500">
            Хотите стать мастером?{" "}
            <Link href="/register/master" className="text-emerald-600 font-semibold hover:underline">
              Заполните анкету
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
