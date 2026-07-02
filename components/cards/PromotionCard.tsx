"use client";

import { Calendar, Tag, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatPrice } from "@/lib/utils";
import type { Promotion } from "@/types";

interface PromotionCardProps {
  promotion: Promotion;
}

export function PromotionCard({ promotion }: PromotionCardProps) {
  const validDate = new Date(promotion.validUntil).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
      {promotion.discount && (
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-1.5 flex items-center gap-2">
          <Tag className="h-3.5 w-3.5 text-white" />
          <span className="text-xs font-bold text-white">СКИДКА {promotion.discount}%</span>
        </div>
      )}
      {promotion.isUrgent && !promotion.discount && (
        <div className="bg-red-500 px-4 py-1.5">
          <span className="text-xs font-bold text-white">СЕГОДНЯ</span>
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <Avatar className="h-10 w-10 shrink-0">
            <AvatarImage src={promotion.masterAvatar} alt={promotion.masterName} />
            <AvatarFallback className="text-xs">{promotion.masterName[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-bold text-slate-900 text-sm leading-tight">{promotion.title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{promotion.masterName}</p>
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-3 line-clamp-2">{promotion.description}</p>

        <div className="flex flex-wrap gap-2 mb-3 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {promotion.city}
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            до {validDate}
          </div>
          <Badge variant="secondary" className="text-xs">{promotion.categoryName}</Badge>
        </div>

        <div className="flex items-center justify-between">
          <div>
            {promotion.originalPrice && (
              <p className="text-xs text-slate-400 line-through">{formatPrice(promotion.originalPrice)}</p>
            )}
            <p className="text-lg font-bold text-emerald-600">{formatPrice(promotion.discountPrice)}</p>
          </div>
          <Button size="sm" className="text-xs">Получить</Button>
        </div>
      </div>
    </div>
  );
}
