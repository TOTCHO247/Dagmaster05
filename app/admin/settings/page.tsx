"use client";

import { useEffect, useState, useCallback } from "react";
import { Settings, Save, RefreshCw, Eye, EyeOff, CheckCircle2 } from "lucide-react";

type SiteSettings = Record<string, string>;

function toast(msg: string, type: "success" | "error" = "success") {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function Field({ label, id, value, onChange, type = "text", placeholder, hint, mask }: {
  label: string; id: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; hint?: string; mask?: boolean;
}) {
  const [show, setShow] = useState(false);
  const inputType = mask ? (show ? "text" : "password") : type;
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">{label}</label>
      <div className="relative">
        <input
          id={id} type={inputType} value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 bg-white"
        />
        {mask && (
          <button type="button" onClick={() => setShow((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

function Toggle({ label, id, checked, onChange, hint }: { label: string; id: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors shrink-0 mt-0.5 ${checked ? "bg-emerald-500" : "bg-slate-200"}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-4" : ""}`} />
      </button>
      <div>
        <label htmlFor={id} className="text-sm font-medium text-slate-700 cursor-pointer" onClick={() => onChange(!checked)}>{label}</label>
        {hint && <p className="text-xs text-slate-400 mt-0.5">{hint}</p>}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings");
      const json = await res.json();
      setSettings(json.data ?? {});
    } catch {
      toast("Ошибка загрузки", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const set = (key: string) => (v: string | boolean) => setSettings((prev) => ({ ...prev, [key]: String(v) }));

  async function save() {
    setSaving(true);
    try {
      await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      toast("Настройки сохранены");
    } catch {
      toast("Ошибка сохранения", "error");
    } finally {
      setSaving(false);
    }
  }

  const s = (key: string, def = "") => settings[key] ?? def;
  const b = (key: string, def = "true") => s(key, def) === "true";

  if (loading) {
    return (
      <div className="p-6 max-w-[900px] mx-auto space-y-5">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 animate-pulse">
            <div className="h-5 w-32 bg-slate-200 rounded" />
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, j) => <div key={j} className="h-10 bg-slate-100 rounded-lg" />)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Настройки сайта</h2>
          <p className="text-sm text-slate-500 mt-0.5">Основные параметры работы сервиса Мастер 05</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"><RefreshCw className="w-4 h-4" /></button>
          <button onClick={save} disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg disabled:opacity-50">
            <Save className="w-4 h-4" />{saving ? "Сохранение..." : "Сохранить всё"}
          </button>
        </div>
      </div>

      {/* General */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-4 h-4 text-slate-400" />Основные настройки
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Название сайта" id="siteName" value={s("siteName", "Мастер 05")} onChange={set("siteName")} placeholder="Мастер 05" />
          <Field label="Домен" id="domain" value={s("domain")} onChange={set("domain")} placeholder="dagmaster05.ru" />
          <div className="md:col-span-2">
            <Field label="Описание сайта" id="description" value={s("description")} onChange={set("description")} placeholder="Найдите проверенного мастера в Дагестане" />
          </div>
          <Field label="Главный город" id="mainCity" value={s("mainCity", "Дербент")} onChange={set("mainCity")} placeholder="Дербент" />
        </div>
      </section>

      {/* Contacts */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Контакты</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="WhatsApp администратора" id="adminWhatsapp" value={s("adminWhatsapp")} onChange={set("adminWhatsapp")} placeholder="+79281234567" hint="Используется для связи с администратором" />
          <Field label="Телефон поддержки" id="supportPhone" value={s("supportPhone")} onChange={set("supportPhone")} placeholder="+79281234567" />
          <Field label="Email info" id="emailInfo" value={s("emailInfo", "info@dagmaster05.ru")} onChange={set("emailInfo")} placeholder="info@dagmaster05.ru" />
          <Field label="Email поддержки" id="emailSupport" value={s("emailSupport", "support@dagmaster05.ru")} onChange={set("emailSupport")} placeholder="support@dagmaster05.ru" />
          <Field label="Email no-reply" id="emailNoReply" value={s("emailNoReply", "no-reply@dagmaster05.ru")} onChange={set("emailNoReply")} placeholder="no-reply@dagmaster05.ru" />
        </div>
      </section>

      {/* Moderation */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Настройки модерации</h3>
        <div className="space-y-4">
          <Toggle
            id="requireApproval" label="Показывать мастеров только после одобрения"
            checked={b("requireApproval")} onChange={(v) => set("requireApproval")(v)}
            hint="Если включено, новые мастера не отображаются на сайте до ручного одобрения" />
          <Toggle
            id="requireReviewModeration" label="Отзывы публиковать только после модерации"
            checked={b("requireReviewModeration")} onChange={(v) => set("requireReviewModeration")(v)}
            hint="Новые отзывы будут в статусе 'На модерации' до проверки администратором" />
          <Toggle
            id="whatsappEnabled" label="Включить кнопку WhatsApp"
            checked={b("whatsappEnabled")} onChange={(v) => set("whatsappEnabled")(v)}
            hint="Показывать кнопку 'Написать в WhatsApp' на карточках мастеров" />
        </div>
      </section>

      {/* WhatsApp templates */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Шаблоны WhatsApp</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Шаблон сообщения мастера</label>
            <textarea value={s("whatsappMasterTemplate", "Здравствуйте! Я нашёл вас на сайте Мастер05.ru и хочу узнать о ваших услугах.")}
              onChange={(e) => set("whatsappMasterTemplate")(e.target.value)}
              rows={2} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 resize-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Шаблон сообщения клиента</label>
            <textarea value={s("whatsappClientTemplate", "Здравствуйте! Оставил заявку на сайте Мастер05.ru и хочу обсудить детали.")}
              onChange={(e) => set("whatsappClientTemplate")(e.target.value)}
              rows={2} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-emerald-400 resize-none" />
          </div>
        </div>
      </section>

      {/* SMTP */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Настройки Email (SMTP)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="SMTP хост" id="smtpHost" value={s("smtpHost")} onChange={set("smtpHost")} placeholder="smtp.mail.ru" />
          <Field label="SMTP порт" id="smtpPort" value={s("smtpPort", "465")} onChange={set("smtpPort")} placeholder="465" />
          <Field label="SMTP пользователь" id="smtpUser" value={s("smtpUser")} onChange={set("smtpUser")} placeholder="no-reply@dagmaster05.ru" />
          <Field label="SMTP пароль" id="smtpPass" value={s("smtpPass")} onChange={set("smtpPass")} placeholder="••••••••" mask />
          <div>
            <Toggle
              id="smtpSecure" label="Использовать SSL/TLS"
              checked={b("smtpSecure")} onChange={(v) => set("smtpSecure")(v)} />
          </div>
        </div>
        <div className="pt-2 border-t border-slate-100">
          <button
            onClick={async () => {
              try {
                await fetch("/api/mail/test");
                toast("Тестовое письмо отправлено на admin email");
              } catch {
                toast("Не удалось отправить письмо — проверьте SMTP настройки", "error");
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium rounded-lg"
          >
            <CheckCircle2 className="w-4 h-4" />
            Отправить тестовое письмо
          </button>
        </div>
      </section>

      {/* DB Migration */}
      <section className="bg-amber-50 rounded-xl border border-amber-200 p-5 space-y-3">
        <h3 className="text-sm font-bold text-amber-900">Обновление базы данных</h3>
        <p className="text-xs text-amber-700 leading-relaxed">
          Запускает <code className="bg-amber-100 px-1 rounded">drizzle/upgrade.sql</code> — создаёт недостающие таблицы (messages, users, cities и др.) и добавляет новые колонки. Безопасно запускать повторно.
        </p>
        <MigrateButton />
      </section>

      {/* Bottom save */}
      <div className="flex justify-end pb-6">
        <button onClick={save} disabled={saving}
          className="flex items-center gap-1.5 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl disabled:opacity-50">
          <Save className="w-4 h-4" />{saving ? "Сохранение..." : "Сохранить настройки"}
        </button>
      </div>
    </div>
  );
}

function MigrateButton() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ results: { sql: string; ok: boolean; error?: string }[]; failed: number } | null>(null);

  const run = async () => {
    setRunning(true);
    setResult(null);
    try {
      const res = await fetch("/api/admin/migrate", { method: "POST" });
      const json = await res.json();
      setResult(json);
    } catch {
      toast("Ошибка запуска миграции", "error");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        onClick={run}
        disabled={running}
        className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
      >
        <RefreshCw className={`w-4 h-4 ${running ? "animate-spin" : ""}`} />
        {running ? "Выполняется..." : "Запустить upgrade.sql"}
      </button>
      {result && (
        <div className={`text-xs rounded-lg px-3 py-2 font-medium ${result.failed === 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
          {result.failed === 0
            ? `✓ Успешно: ${result.results.length} операций`
            : `Ошибок: ${result.failed} из ${result.results.length}`}
          {result.failed > 0 && (
            <ul className="mt-1 space-y-0.5 font-normal">
              {result.results.filter((r) => !r.ok).map((r, i) => (
                <li key={i}><span className="font-mono">{r.sql}…</span> → {r.error}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
