import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Политика конфиденциальности — Мастер 05",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Политика конфиденциальности</h1>
      <p className="text-slate-500 text-sm mb-8">Последнее обновление: 1 января 2025 года</p>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm prose prose-slate max-w-none space-y-5">
        <section>
          <h2 className="text-lg font-bold text-slate-900">1. Общие положения</h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных
            пользователей платформы «Мастер 05» (далее — Сервис). Используя Сервис, вы соглашаетесь
            с условиями настоящей Политики.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">2. Какие данные мы собираем</h2>
          <ul className="text-slate-600 text-sm space-y-1 list-disc list-inside">
            <li>Номер телефона — для регистрации и связи</li>
            <li>Имя — для персонализации</li>
            <li>Адрес электронной почты — для уведомлений (если указан)</li>
            <li>Город и район — для поиска мастеров рядом</li>
            <li>История заявок и отзывов</li>
            <li>Данные об устройстве и браузере — для работы сервиса</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">3. Как мы используем данные</h2>
          <ul className="text-slate-600 text-sm space-y-1 list-disc list-inside">
            <li>Для предоставления услуг платформы</li>
            <li>Для связи с вами по заявкам</li>
            <li>Для отправки уведомлений о статусе заявок и профилей</li>
            <li>Для улучшения качества сервиса</li>
            <li>Мы не продаём ваши данные третьим лицам</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">4. Хранение и защита</h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Ваши данные хранятся на защищённых серверах. Мы используем шифрование и современные методы
            защиты информации. Доступ к данным имеют только сотрудники, которым это необходимо для работы.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">5. Электронные уведомления</h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Если вы указали email при регистрации или создании заявки, мы можем отправлять вам системные
            уведомления с адреса <span className="text-emerald-600">no-reply@dagmaster05.ru</span>.
            Эти письма носят информационный характер. Отвечать на них не нужно — для связи используйте{" "}
            <a href="mailto:support@dagmaster05.ru" className="text-emerald-600 underline">support@dagmaster05.ru</a>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">6. Ваши права</h2>
          <ul className="text-slate-600 text-sm space-y-1 list-disc list-inside">
            <li>Запросить доступ к своим данным</li>
            <li>Попросить исправить или удалить данные</li>
            <li>Отозвать согласие на обработку</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">7. Контакты</h2>
          <p className="text-slate-600 text-sm">
            По вопросам обработки данных:{" "}
            <a href="mailto:info@dagmaster05.ru" className="text-emerald-600 underline">info@dagmaster05.ru</a>
          </p>
          <p className="text-slate-600 text-sm mt-1">
            Поддержка пользователей:{" "}
            <a href="mailto:support@dagmaster05.ru" className="text-emerald-600 underline">support@dagmaster05.ru</a>
          </p>
        </section>
      </div>
    </div>
  );
}
