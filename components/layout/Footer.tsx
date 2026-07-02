import Link from "next/link";
import { Wrench, MessageCircle, MapPin, Shield, Star, Mail } from "lucide-react";

const FOOTER_LINKS = {
  services: [
    { href: "/categories", label: "Все услуги" },
    { href: "/masters", label: "Каталог мастеров" },
    { href: "/requests", label: "Открытые заявки" },
    { href: "/promotions", label: "Акции мастеров" },
    { href: "/prices", label: "Средние цены" },
  ],
  cities: [
    { href: "/cities/derbent", label: "Дербент" },
    { href: "/cities/mahachkala", label: "Махачкала" },
    { href: "/cities/kaspiysk", label: "Каспийск" },
    { href: "/cities/izerbash", label: "Избербаш" },
    { href: "/cities/buynaksk", label: "Буйнакск" },
    { href: "/cities/hasavyurt", label: "Хасавюрт" },
  ],
  masters: [
    { href: "/register/master", label: "Стать мастером" },
    { href: "/pricing", label: "Тарифы" },
    { href: "/dashboard/master", label: "Кабинет мастера" },
    { href: "/safety", label: "Как мы проверяем" },
  ],
  legal: [
    { href: "/privacy", label: "Политика конфиденциальности" },
    { href: "/terms", label: "Пользовательское соглашение" },
    { href: "/personal-data", label: "Обработка данных" },
    { href: "/contacts", label: "Контакты" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="h-9 w-9 rounded-xl bg-emerald-600 flex items-center justify-center">
                <Wrench className="h-5 w-5 text-white" />
              </div>
              <span className="font-extrabold text-white text-lg">Мастер 05</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Платформа проверенных мастеров для Дагестана. Оставьте заявку — мастера сами предложат цену.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <MapPin className="h-3.5 w-3.5 text-emerald-500" />
              Дербент, Дагестан
            </div>
            {/* Contacts in brand block */}
            <div className="mt-3 space-y-1.5">
              <a href="mailto:info@dagmaster05.ru" className="flex items-center gap-2 text-xs text-slate-400 hover:text-emerald-400 transition-colors">
                <Mail className="h-3 w-3 text-slate-500" />
                info@dagmaster05.ru
              </a>
              <a href="mailto:support@dagmaster05.ru" className="flex items-center gap-2 text-xs text-slate-400 hover:text-emerald-400 transition-colors">
                <Mail className="h-3 w-3 text-slate-500" />
                support@dagmaster05.ru
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-bold text-white text-sm mb-3">Услуги</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.services.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cities */}
          <div>
            <h3 className="font-bold text-white text-sm mb-3">Города</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.cities.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Masters */}
          <div>
            <h3 className="font-bold text-white text-sm mb-3">Мастерам</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.masters.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-bold text-white text-sm mb-3">Документы</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Trust Badges + copyright */}
        <div className="border-t border-slate-800 mt-10 pt-8">
          <div className="flex flex-wrap gap-6 items-center justify-between">
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Shield className="h-4 w-4 text-emerald-500" />
                Проверенные мастера
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Star className="h-4 w-4 text-amber-400" />
                Реальные отзывы
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <MessageCircle className="h-4 w-4 text-green-500" />
                WhatsApp связь
              </div>
            </div>
            <p className="text-xs text-slate-600">
              © 2025 Мастер 05. Все права защищены.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
