export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { Phone, MessageCircle, MapPin, Clock, Star, Shield, CheckCircle2, Award, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { MasterCard } from "@/components/cards/MasterCard";
import { getMasterById, getMasters, getCategories } from "@/lib/db/queries";
import { formatPrice, pluralize } from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const master = await getMasterById(id);
  if (!master) return { title: "Мастер не найден" };
  return {
    title: `${master.name} — ${master.profession} в ${master.city}`,
    description: `${master.name}: ${master.profession} в ${master.city}. Рейтинг ${master.rating}, ${master.completedOrders} выполненных заказов. Цена от ${master.priceFrom} ₽.`,
  };
}

export default async function MasterPage({ params }: Props) {
  const { id } = await params;
  const [master, allMasters, allCategories] = await Promise.all([
    getMasterById(id),
    getMasters(),
    getCategories(),
  ]);
  if (!master) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <p className="text-5xl mb-4">🔍</p>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Мастер не найден</h1>
        <p className="text-slate-500 mb-6">Возможно, профиль ещё не одобрен или был удалён.</p>
        <Link href="/masters" className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
          Найти мастера
        </Link>
      </div>
    );
  }

  const masterCategories = master.categories
    .map((cId) => allCategories.find((c) => c.id === cId))
    .filter(Boolean);

  const similarMasters = allMasters.filter(
    (m) => m.id !== master.id && m.categories.some((c) => master.categories.includes(c))
  ).slice(0, 4);

  const initials = master.name.split(" ").map((n) => n[0]).join("").slice(0, 2);

  const statusLabel = {
    available: { text: "Свободен сегодня", color: "text-green-600 bg-green-50 border-green-200" },
    busy: { text: "Занят сегодня", color: "text-orange-600 bg-orange-50 border-orange-200" },
    urgent: { text: "Срочный выезд", color: "text-red-600 bg-red-50 border-red-200" },
  }[master.status];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6">
        <Link href="/" className="hover:text-emerald-600">Главная</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/masters" className="hover:text-emerald-600">Мастера</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-slate-700">{master.name}</span>
      </nav>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left - Profile Info */}
        <div className="lg:col-span-2 space-y-5">
          {/* Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-start gap-5">
              <div className="relative shrink-0">
                <Avatar className="h-24 w-24 border-4 border-slate-100">
                  <AvatarImage src={master.avatar} alt={master.name} />
                  <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                </Avatar>
                {master.isAvailableToday && (
                  <span className="absolute bottom-1 right-1 h-5 w-5 rounded-full bg-green-500 border-2 border-white" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">{master.name}</h1>
                    <p className="text-slate-500">{master.profession}</p>
                  </div>
                  {master.isPro && <Badge variant="pro">PRO</Badge>}
                  {master.plan === "top" && <Badge variant="gold"><Award className="h-3 w-3" />Топ-мастер</Badge>}
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <StarRating rating={master.rating} size="md" />
                  <span className="text-sm text-slate-500">
                    {pluralize(master.reviews.length, "отзыв", "отзыва", "отзывов")} · {master.completedOrders} заказов
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  {master.isVerified && (
                    <Badge variant="verified" className="text-xs">
                      <CheckCircle2 className="h-3 w-3" /> Проверенный мастер
                    </Badge>
                  )}
                  <span className={`text-xs px-2.5 py-1 rounded-full border ${statusLabel.color}`}>
                    {statusLabel.text}
                  </span>
                  {master.badges.filter(b => b.type === "docverified" || b.type === "phoneverified").map((b) => (
                    <Badge key={b.type} variant="secondary" className="text-xs">
                      <Shield className="h-3 w-3" /> {b.label}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
              <div className="text-center">
                <p className="text-2xl font-black text-slate-900">{master.experience}</p>
                <p className="text-xs text-slate-400">лет опыта</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-black text-emerald-600">{master.rating}</p>
                <p className="text-xs text-slate-400">рейтинг</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-black text-slate-900">{master.completedOrders}</p>
                <p className="text-xs text-slate-400">заказов</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-emerald-600">{formatPrice(master.priceFrom)}</p>
                <p className="text-xs text-slate-400">от / выезд</p>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-3">О мастере</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{master.about}</p>

            <div className="flex flex-wrap gap-3 mt-4 text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-500" />
                {master.city} · {master.districts.join(", ")}
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-blue-500" />
                Отвечает {master.responseTime}
              </div>
            </div>

            {/* Categories */}
            <div className="mt-4">
              <p className="text-xs font-semibold text-slate-400 mb-2">СПЕЦИАЛИЗАЦИИ</p>
              <div className="flex flex-wrap gap-2">
                {masterCategories.map((cat) => cat && (
                  <Link key={cat.id} href={`/categories/${cat.slug}`}>
                    <Badge variant="secondary" className="cursor-pointer hover:bg-emerald-50">{cat.name}</Badge>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Services & Prices */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-4">Услуги и цены</h2>
            <div className="space-y-2">
              {master.services.map((svc, i) => (
                <div key={i} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                  <span className="text-sm text-slate-700">{svc.name}</span>
                  <span className="text-sm font-semibold text-emerald-600 shrink-0 ml-4">
                    от {formatPrice(svc.priceFrom)}
                    {svc.priceTo && ` — ${formatPrice(svc.priceTo)}`}
                    {svc.unit && ` / ${svc.unit}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Photos */}
          {master.photos.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-bold text-slate-900 mb-4">Фото работ</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {master.photos.map((photo, i) => (
                  <div key={i} className="aspect-square rounded-xl overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo} alt={`Работа ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {master.reviews.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-bold text-slate-900 mb-4">
                Отзывы ({master.reviews.length})
              </h2>
              <div className="space-y-4">
                {master.reviews.map((review) => (
                  <div key={review.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{review.authorName}</p>
                        <p className="text-xs text-slate-400">{review.orderTitle}</p>
                      </div>
                      <div className="text-right">
                        <StarRating rating={review.rating} size="sm" showValue={false} />
                        <p className="text-xs text-slate-400 mt-0.5">
                          {new Date(review.date).toLocaleDateString("ru-RU")}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{review.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right - Contact Sidebar */}
        <div className="space-y-4">
          {/* Contact Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm sticky top-20">
            <p className="text-center text-sm text-slate-500 mb-4">
              Цена выезда: <strong className="text-slate-900">{formatPrice(master.priceFrom)}</strong>
            </p>

            <div className="space-y-3">
              <a href={`tel:${master.phone}`} className="block">
                <Button className="w-full gap-2" size="lg">
                  <Phone className="h-4 w-4" />
                  Позвонить
                </Button>
              </a>
              <a href={`https://wa.me/${master.whatsapp}`} target="_blank" rel="noopener noreferrer" className="block">
                <Button variant="whatsapp" className="w-full gap-2" size="lg">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </Button>
              </a>
              <Link href={`/create-request?master=${master.id}`} className="block">
                <Button variant="outline" className="w-full" size="lg">
                  Оставить заявку
                </Button>
              </Link>
            </div>

            <div className="mt-5 pt-5 border-t border-slate-100 space-y-2 text-xs text-slate-500">
              {master.isVerified && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Документы проверены администратором
                </div>
              )}
              {master.phoneVerified && (
                <div className="flex items-center gap-2">
                  <Shield className="h-3.5 w-3.5 text-blue-500" />
                  Телефон подтверждён
                </div>
              )}
              <div className="flex items-center gap-2">
                <Star className="h-3.5 w-3.5 text-amber-400" />
                Отзывы только после реальных заказов
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4">
            <p className="text-xs font-semibold text-emerald-700 mb-2">СТАТИСТИКА</p>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Просмотры профиля</span>
                <span className="font-semibold text-slate-900">{master.viewCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Выполнено заказов</span>
                <span className="font-semibold text-slate-900">{master.completedOrders}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Опыт работы</span>
                <span className="font-semibold text-slate-900">{master.experience} лет</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Masters */}
      {similarMasters.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Похожие мастера</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {similarMasters.map((m) => (
              <MasterCard key={m.id} master={m} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
