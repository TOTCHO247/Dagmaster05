"use client";

import Link from "next/link";
import { MapPin, MessageCircle, CheckCircle2, Zap, Star, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { formatPrice, pluralize } from "@/lib/utils";
import type { Master } from "@/types";

interface MasterCardProps {
  master: Master;
  onRequest?: (masterId: string) => void;
}

export function MasterCard({ master, onRequest }: MasterCardProps) {
  const initials = master.name.split(" ").map((n) => n[0]).join("").slice(0, 2);

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
      {/* Top accent bar */}
      {master.isPro && <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 to-blue-400" />}
      {master.status === "urgent" && <div className="absolute top-0 left-0 right-0 h-0.5 bg-red-500" />}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="relative shrink-0">
            <Avatar className="h-14 w-14 border-2 border-slate-100">
              <AvatarImage src={master.avatar} alt={master.name} />
              <AvatarFallback className="text-sm">{initials}</AvatarFallback>
            </Avatar>
            {master.isAvailableToday && (
              <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-green-500 border-2 border-white" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-sm leading-tight">{master.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{master.profession}</p>
              </div>
              {master.isPro && (
                <Badge variant="pro" className="text-xs shrink-0">PRO</Badge>
              )}
            </div>

            <div className="flex items-center gap-2 mt-1.5">
              <StarRating rating={master.rating} size="sm" />
              <span className="text-xs text-slate-400">
                {pluralize(master.reviewCount, "отзыв", "отзыва", "отзывов")}
              </span>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {master.isVerified && (
            <Badge variant="verified" className="text-xs">
              <CheckCircle2 className="h-3 w-3" />
              Проверенный
            </Badge>
          )}
          {master.isAvailableToday && (
            <Badge variant="available" className="text-xs">
              <Zap className="h-3 w-3" />
              Свободен сегодня
            </Badge>
          )}
          {master.status === "urgent" && (
            <Badge variant="urgent" className="text-xs">
              Срочный выезд
            </Badge>
          )}
          {master.plan === "top" && (
            <Badge variant="gold" className="text-xs">
              <Award className="h-3 w-3" />
              Топ-мастер
            </Badge>
          )}
        </div>

        {/* Info */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mb-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{master.city}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>{master.completedOrders} заказов</span>
          </div>
          <div className="flex items-center gap-1.5 col-span-2">
            <span className="font-semibold text-emerald-700 text-sm">
              от {formatPrice(master.priceFrom)}
            </span>
            <span className="text-slate-400">· опыт {master.experience} лет</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link href={`/masters/${master.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full text-xs">
              Профиль
            </Button>
          </Link>
          <Button
            variant="whatsapp"
            size="icon"
            className="h-9 w-9 shrink-0"
            onClick={() => window.open(`https://wa.me/${master.whatsapp}`, "_blank")}
            title="WhatsApp"
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
          <Link href={`/create-request?master=${master.id}`} className="flex-1">
            <Button
              variant="default"
              size="sm"
              className="w-full text-xs"
              onClick={() => onRequest?.(master.id)}
            >
              Заявка
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
