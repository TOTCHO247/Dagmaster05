import type { Metadata } from "next";

export const metadata: Metadata = { title: "Согласие на обработку персональных данных — Мастер 05" };

export default function PersonalDataPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
        Согласие на обработку персональных данных
      </h1>
      <p className="text-slate-500 text-sm mb-8">Редакция от 1 января 2025 года</p>
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5 text-sm text-slate-600 leading-relaxed">
        <p>
          Предоставляя свои персональные данные на платформе «Мастер 05», я, дееспособный гражданин,
          даю согласие на их обработку следующим образом:
        </p>
        <div>
          <p className="font-semibold text-slate-900 mb-2">Объём данных:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Фамилия, имя, отчество</li>
            <li>Номер мобильного телефона</li>
            <li>Адрес электронной почты (если указан)</li>
            <li>Город и район проживания</li>
            <li>Фотографии (для мастеров)</li>
            <li>История заявок и отзывов</li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900 mb-2">Цели обработки:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Регистрация и идентификация пользователя</li>
            <li>Обеспечение работы сервиса</li>
            <li>Связь с пользователем по заявкам</li>
            <li>Отправка системных уведомлений на email</li>
            <li>Улучшение качества услуг</li>
          </ul>
        </div>
        <p>
          Согласие действует до его отзыва. Для отзыва необходимо написать на{" "}
          <a href="mailto:info@dagmaster05.ru" className="text-emerald-600 underline">info@dagmaster05.ru</a>.
        </p>
        <p>
          По вопросам поддержки обращайтесь:{" "}
          <a href="mailto:support@dagmaster05.ru" className="text-emerald-600 underline">support@dagmaster05.ru</a>
        </p>
      </div>
    </div>
  );
}
