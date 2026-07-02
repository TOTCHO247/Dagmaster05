import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Пользовательское соглашение — Мастер 05",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Пользовательское соглашение</h1>
      <p className="text-slate-500 text-sm mb-8">Последнее обновление: 1 января 2025 года</p>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        {[
          {
            title: "1. Предмет соглашения",
            text: "Настоящее Соглашение регулирует использование платформы «Мастер 05» — онлайн-сервиса для поиска мастеров и размещения заявок на бытовые услуги на территории Дагестана.",
          },
          {
            title: "2. Регистрация",
            text: "Для использования сервиса необходимо указать контактные данные (имя, телефон). Пользователь несёт ответственность за достоверность указанных данных.",
          },
          {
            title: "3. Правила для заказчиков",
            text: "Заказчики обязаны: указывать точное описание задачи, оплачивать услуги мастера по договорённости, оставлять честные отзывы после выполнения работ.",
          },
          {
            title: "4. Правила для мастеров",
            text: "Мастера обязаны: указывать достоверную информацию о себе, выполнять работу качественно и в срок, уведомлять о невозможности выехать заблаговременно.",
          },
          {
            title: "5. Ответственность сервиса",
            text: "«Мастер 05» является информационным посредником и не несёт ответственности за качество выполненных работ. Мы помогаем найти исполнителя, но не контролируем процесс выполнения.",
          },
          {
            title: "6. Монетизация",
            text: "Мастера могут использовать платные тарифы для увеличения количества откликов и продвижения профиля. Для заказчиков сервис бесплатен.",
          },
          {
            title: "7. Нарушения",
            text: "Сервис вправе заблокировать пользователей за: мошенничество, спам, оскорбительное поведение, подделку отзывов, нарушение правил сообщества.",
          },
        ].map(({ title, text }) => (
          <div key={title}>
            <h2 className="font-bold text-slate-900 mb-2">{title}</h2>
            <p className="text-slate-600 text-sm leading-relaxed">{text}</p>
          </div>
        ))}

        <div>
          <h2 className="font-bold text-slate-900 mb-2">8. Контакты</h2>
          <p className="text-slate-600 text-sm">
            По вопросам соглашения:{" "}
            <a href="mailto:info@dagmaster05.ru" className="text-emerald-600 underline">info@dagmaster05.ru</a>
          </p>
          <p className="text-slate-600 text-sm mt-1">
            Поддержка:{" "}
            <a href="mailto:support@dagmaster05.ru" className="text-emerald-600 underline">support@dagmaster05.ru</a>
          </p>
        </div>
      </div>
    </div>
  );
}
