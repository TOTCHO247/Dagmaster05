"use client";

import Link from "next/link";
import { Wrench, Zap, Droplets, Package, Settings, Wind, Camera, Wifi, Users, Truck, Sparkles, DoorOpen, Flame, HardHat, Home, Lock, Smartphone, Tv, ArrowRight } from "lucide-react";
import { cn, formatPrice, pluralize } from "@/lib/utils";
import type { Category } from "@/types";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Wrench, Zap, Droplets, Package, Settings, Wind, Camera, Wifi, Users, Truck, Sparkles, DoorOpen, Flame, HardHat, Home, Lock, Smartphone, Tv,
};

interface CategoryCardProps {
  category: Category;
  variant?: "default" | "compact";
}

export function CategoryCard({ category, variant = "default" }: CategoryCardProps) {
  const Icon = ICON_MAP[category.icon] || Wrench;

  if (variant === "compact") {
    return (
      <Link href={`/categories/${category.slug}`}>
        <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 hover:shadow-sm transition-all duration-200 group cursor-pointer">
          <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0", category.color)}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{category.name}</p>
            <p className="text-xs text-slate-400">{pluralize(category.masterCount, "мастер", "мастера", "мастеров")}</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-emerald-500 transition-colors shrink-0" />
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/categories/${category.slug}`}>
      <div className="group bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer h-full flex flex-col">
        <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center mb-3", category.color)}>
          <Icon className="h-6 w-6" />
        </div>

        <h3 className="font-bold text-slate-900 text-sm mb-1 group-hover:text-emerald-700 transition-colors">
          {category.name}
        </h3>
        <p className="text-xs text-slate-500 flex-1 line-clamp-2 mb-3">{category.description}</p>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">от</p>
            <p className="text-sm font-bold text-emerald-600">{formatPrice(category.priceFrom)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">{pluralize(category.masterCount, "мастер", "мастера", "мастеров")}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
