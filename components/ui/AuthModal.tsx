"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, Mail, Lock, User, MapPin, Eye, EyeOff, Wrench, Shield, RefreshCw, Briefcase, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CITIES } from "@/data/mock-data";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  defaultTab?: "login" | "register";
}

export function AuthModal({ open, onClose, defaultTab = "login" }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">(defaultTab);
  const [showPass, setShowPass] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Registration: step 1 = fill form, step 2 = enter code
  const [regRole, setRegRole] = useState<"customer" | "master">("customer");
  const [regStep, setRegStep] = useState<1 | 2>(1);
  const [regForm, setRegForm] = useState({ email: "", firstName: "", lastName: "", city: "", password: "" });
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [code, setCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });

  useEffect(() => { setTab(defaultTab); }, [defaultTab, open]);
  useEffect(() => {
    if (!open) {
      setError(null);
      setShowPass(false);
      setRegStep(1);
      setRegRole("customer");
      setCode("");
      setResendCooldown(0);
      setRegErrors({});
    }
  }, [open]);

  // Countdown for resend button
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const filteredCities = cityQuery.trim().length >= 1
    ? CITIES.filter((c) => c.toLowerCase().includes(cityQuery.toLowerCase())).slice(0, 8)
    : [];

  // ── Login ──────────────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!loginForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.email)) {
      return setError("Введите корректный e-mail");
    }
    if (loginForm.password.length < 6) return setError("Пароль должен быть не менее 6 символов");

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginForm.email.toLowerCase(), password: loginForm.password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Ошибка входа"); return; }
      localStorage.setItem("dagmaster_user", JSON.stringify(data.user));
      onClose();
      router.push(data.user.role === "master" ? "/dashboard/master" : "/dashboard/customer");
      router.refresh();
    } catch {
      setError("Ошибка соединения");
    } finally {
      setLoading(false);
    }
  };

  // ── Register step 1: send code ─────────────────────────────────────────────
  const sendCode = async () => {
    setError(null);
    const errs: Record<string, string> = {};
    if (!regForm.firstName.trim()) errs.firstName = "Введите имя";
    if (!regForm.lastName.trim()) errs.lastName = "Введите фамилию";
    if (!regForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regForm.email))
      errs.email = "Введите корректный e-mail";
    if (regForm.password.length < 6) errs.password = "Минимум 6 символов";
    if (Object.keys(errs).length > 0) {
      setRegErrors(errs);
      return;
    }
    setRegErrors({});

    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regForm.email.toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Ошибка отправки кода"); return; }
      setRegStep(2);
      setResendCooldown(60);
    } catch {
      setError("Ошибка соединения");
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendCode();
  };

  // ── Register step 2: verify code + create account ─────────────────────────
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (code.length !== 6) return setError("Введите 6-значный код из письма");

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: regForm.email.toLowerCase(),
          firstName: regForm.firstName,
          lastName: regForm.lastName,
          city: regForm.city || null,
          password: regForm.password,
          code,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Ошибка регистрации"); return; }
      localStorage.setItem("dagmaster_user", JSON.stringify(data.user));
      onClose();
      router.push("/dashboard/customer");
      router.refresh();
    } catch {
      setError("Ошибка соединения");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-emerald-600 flex items-center justify-center">
              <Wrench className="h-4 w-4 text-white" />
            </div>
            <span className="font-extrabold text-slate-900">Мастер 05</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-100 rounded-xl m-4 mb-0 p-1">
          {(["login", "register"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(null); setRegStep(1); setCode(""); }}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-semibold transition-all",
                tab === t ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500",
              )}
            >
              {t === "login" ? "Войти" : "Зарегистрироваться"}
            </button>
          ))}
        </div>

        <div className="p-4 pt-3">
          {error && (
            <div className="mb-3 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3" noValidate>
              <Field label="E-mail" icon={<Mail className="h-4 w-4 text-slate-400" />}>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="example@mail.ru"
                  className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
                  autoComplete="email"
                />
              </Field>
              <Field label="Пароль" icon={<Lock className="h-4 w-4 text-slate-400" />}>
                <input
                  type={showPass ? "text" : "password"}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Минимум 6 символов"
                  className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPass((v) => !v)} className="text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Вход..." : "Войти"}
              </Button>
            </form>

          ) : regStep === 1 ? (
            /* ─ Register step 1: role + form ─ */
            <div className="space-y-3">
              {/* Role selector */}
              <div className="grid grid-cols-2 gap-2">
                {(["customer", "master"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => { setRegRole(r); setError(null); }}
                    className={cn(
                      "flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 text-sm font-semibold transition-all",
                      regRole === r
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300",
                    )}
                  >
                    {r === "customer" ? <User className="h-5 w-5" /> : <Briefcase className="h-5 w-5" />}
                    {r === "customer" ? "Заказчик" : "Мастер"}
                  </button>
                ))}
              </div>

              {regRole === "master" ? (
                /* ─ Master: redirect to full form ─ */
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center space-y-3">
                  <p className="text-sm text-slate-700 leading-snug">
                    Для регистрации как мастер заполните подробную анкету — это займёт 3–5 минут.
                  </p>
                  <a
                    href="/register/master"
                    onClick={onClose}
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    Заполнить анкету мастера
                    <ChevronRight className="h-4 w-4" />
                  </a>
                  <p className="text-xs text-slate-500">
                    Уже есть аккаунт?{" "}
                    <button type="button" onClick={() => { setTab("login"); setError(null); }} className="text-emerald-600 font-semibold hover:underline">
                      Войти
                    </button>
                  </p>
                </div>
              ) : (
            <form key="customer-form" onSubmit={handleSendCode} className="space-y-3" noValidate>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Имя" icon={<User className="h-4 w-4 text-slate-400" />} error={regErrors.firstName}>
                  <input
                    type="text"
                    value={regForm.firstName}
                    onChange={(e) => { setRegForm((p) => ({ ...p, firstName: e.target.value })); setRegErrors((p) => ({ ...p, firstName: "" })); }}
                    placeholder="Магомед"
                    className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
                  />
                </Field>
                <Field label="Фамилия" icon={null} error={regErrors.lastName}>
                  <input
                    type="text"
                    value={regForm.lastName}
                    onChange={(e) => { setRegForm((p) => ({ ...p, lastName: e.target.value })); setRegErrors((p) => ({ ...p, lastName: "" })); }}
                    placeholder="Алиев"
                    className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
                  />
                </Field>
              </div>

              <Field label="E-mail" icon={<Mail className="h-4 w-4 text-slate-400" />} error={regErrors.email}>
                <input
                  type="email"
                  value={regForm.email}
                  onChange={(e) => { setRegForm((p) => ({ ...p, email: e.target.value })); setRegErrors((p) => ({ ...p, email: "" })); }}
                  placeholder="example@mail.ru"
                  className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
                  autoComplete="email"
                />
              </Field>

              {/* City combobox */}
              <div className="relative">
                <label className="block text-xs font-medium text-slate-600 mb-1">Город (необязательно)</label>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-white focus-within:border-slate-300 transition-colors">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={cityQuery || regForm.city}
                    onChange={(e) => {
                      setCityQuery(e.target.value);
                      setRegForm((p) => ({ ...p, city: e.target.value }));
                      setCityOpen(true);
                    }}
                    onFocus={() => { if (cityQuery.length >= 1 || regForm.city) setCityOpen(true); }}
                    placeholder="Введите город"
                    className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
                    autoComplete="off"
                  />
                </div>
                {cityOpen && filteredCities.length > 0 && (
                  <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden max-h-40 overflow-y-auto">
                    {filteredCities.map((c) => (
                      <li key={c}>
                        <button
                          type="button"
                          onClick={() => { setRegForm((p) => ({ ...p, city: c })); setCityQuery(""); setCityOpen(false); }}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          {c}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Field label="Пароль" icon={<Lock className="h-4 w-4 text-slate-400" />} error={regErrors.password}>
                <input
                  type={showPass ? "text" : "password"}
                  value={regForm.password}
                  onChange={(e) => { setRegForm((p) => ({ ...p, password: e.target.value })); setRegErrors((p) => ({ ...p, password: "" })); }}
                  placeholder="Минимум 6 символов"
                  className="flex-1 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPass((v) => !v)} className="text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Отправляем код..." : "Получить код на почту"}
              </Button>
            </form>
              )}
            </div>

          ) : (
            /* ─ Register step 2: enter code ─ */
            <form onSubmit={handleRegister} className="space-y-4" noValidate>
              <div className="text-center py-2">
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
                  <Mail className="h-6 w-6 text-emerald-600" />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Код отправлен на<br />
                  <span className="font-semibold text-slate-900">{regForm.email}</span>
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 text-xs text-amber-700 leading-relaxed">
                <span className="font-semibold">Не пришёл код?</span> Проверьте папку <span className="font-semibold">«Спам»</span> — письмо могло попасть туда. Также убедитесь, что email введён верно.
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Код из письма</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  className="w-full text-center text-2xl font-bold tracking-[0.5em] border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-emerald-400 text-slate-900 bg-white"
                  autoFocus
                />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading || code.length !== 6}>
                {loading ? "Создаём аккаунт..." : "Подтвердить и зарегистрироваться"}
              </Button>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => { setRegStep(1); setCode(""); setError(null); }}
                  className="text-xs text-slate-500 hover:text-slate-700"
                >
                  ← Изменить данные
                </button>
                <button
                  type="button"
                  onClick={sendCode}
                  disabled={resendCooldown > 0 || loading}
                  className={cn(
                    "flex items-center gap-1 text-xs font-medium transition-colors",
                    resendCooldown > 0
                      ? "text-slate-400 cursor-default"
                      : "text-emerald-600 hover:text-emerald-700",
                  )}
                >
                  <RefreshCw className="h-3 w-3" />
                  {resendCooldown > 0 ? `Повторно через ${resendCooldown}с` : "Отправить снова"}
                </button>
              </div>
            </form>
          )}

          <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5 mt-3">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            Ваши данные в безопасности
          </p>

          {tab === "login" && (
            <p className="text-xs text-center text-slate-500 mt-2">
              Хотите стать мастером?{" "}
              <a href="/register/master" onClick={onClose} className="text-emerald-600 font-semibold hover:underline">
                Заполните анкету
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, icon, children, error }: { label: string; icon: React.ReactNode; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      <div className={cn(
        "flex items-center gap-2 border rounded-xl px-3 py-2.5 bg-white focus-within:border-slate-300 transition-colors",
        error ? "border-red-400 bg-red-50" : "border-slate-200"
      )}>
        {icon}
        {children}
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
