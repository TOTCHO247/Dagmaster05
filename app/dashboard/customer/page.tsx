"use client";

import { useState, useEffect } from "react";
import { FileText, Star, Clock, Plus, Heart } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { RequestCard } from "@/components/cards/RequestCard";
import { MasterCard } from "@/components/cards/MasterCard";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import type { ServiceRequest, Master } from "@/types";

const FAVORITES_KEY = "dagmaster_favorites";

function getFavoriteIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function removeFavorite(id: string) {
  const ids = getFavoriteIds().filter((x) => x !== id);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

export default function CustomerDashboardPage() {
  const [user, setUser] = useState<{ email: string; name: string; role: string } | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [allMasters, setAllMasters] = useState<Master[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("dagmaster_user");
      if (stored) setUser(JSON.parse(stored));
    } catch { /* ignore */ }

    setFavoriteIds(getFavoriteIds());

    let userId: string | null = null;
    try {
      const stored = localStorage.getItem("dagmaster_user");
      if (stored) userId = JSON.parse(stored).id ?? null;
    } catch { /* ignore */ }

    Promise.all([
      fetch(`/api/data/requests${userId ? `?userId=${userId}` : ""}`).then((r) => r.json()).catch(() => ({ requests: [] })),
      fetch("/api/data/masters").then((r) => r.json()).catch(() => ({ masters: [] })),
    ]).then(([rData, mData]) => {
      setRequests(rData.requests ?? []);
      setAllMasters(mData.masters ?? []);
      setLoading(false);
    });
  }, []);

  const displayName = user?.name ?? "Гость";
  const initials = displayName.charAt(0).toUpperCase();
  const favoriteMasters = allMasters.filter((m) => favoriteIds.includes(m.id));

  function handleRemoveFavorite(id: string) {
    removeFavorite(id);
    setFavoriteIds((prev) => prev.filter((x) => x !== id));
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 shadow-sm">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-xl font-bold bg-emerald-100 text-emerald-700">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-xl font-extrabold text-slate-900">{displayName}</h1>
            <p className="text-slate-500 text-sm">{user?.email ?? ""}</p>
            <p className="text-xs text-slate-400 mt-1">Личный кабинет заказчика</p>
          </div>
          <Link href="/create-request">
            <Button className="gap-2 hidden sm:flex">
              <Plus className="h-4 w-4" />
              Новая заявка
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-slate-100">
          {[
            { label: "Заявок создано", value: String(requests.length), icon: FileText, color: "text-blue-600" },
            { label: "В работе", value: "0", icon: Clock, color: "text-orange-600" },
            { label: "Выполнено", value: "0", icon: Star, color: "text-emerald-600" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="text-center">
              <Icon className={`h-5 w-5 mx-auto mb-1 ${color}`} />
              <p className="text-2xl font-black text-slate-900">{loading ? "—" : value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <Tabs defaultValue="requests">
        <TabsList className="w-full sm:w-auto mb-6">
          <TabsTrigger value="requests">Мои заявки</TabsTrigger>
          <TabsTrigger value="favorites">
            Избранные
            {favoriteIds.length > 0 && (
              <span className="ml-1.5 min-w-[18px] h-[18px] bg-emerald-500 text-white text-[10px] font-bold rounded-full inline-flex items-center justify-center px-1">
                {favoriteIds.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="reviews">Мои отзывы</TabsTrigger>
        </TabsList>

        <TabsContent value="requests">
          {loading ? (
            <div className="text-center py-12 text-slate-400">Загрузка...</div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <FileText className="h-12 w-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-700 font-semibold">Заявок пока нет</p>
              <p className="text-slate-500 text-sm mt-1">Создайте вашу первую заявку</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => (
                <RequestCard key={req.id} request={req} showRespond={false} />
              ))}
            </div>
          )}
          <div className="text-center pt-4">
            <Link href="/create-request">
              <Button variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                Создать новую заявку
              </Button>
            </Link>
          </div>
        </TabsContent>

        <TabsContent value="favorites">
          {loading ? (
            <div className="text-center py-12 text-slate-400">Загрузка...</div>
          ) : favoriteMasters.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <Heart className="h-12 w-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-700 font-semibold">Нет избранных мастеров</p>
              <p className="text-slate-500 text-sm mt-1">Нажмите на сердечко на карточке мастера чтобы добавить в избранное</p>
              <Link href="/masters" className="mt-4 inline-block">
                <Button variant="outline" size="sm">Найти мастера</Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favoriteMasters.map((m) => (
                <div key={m.id} className="relative">
                  <MasterCard master={m} />
                  <button
                    onClick={() => handleRemoveFavorite(m.id)}
                    className="absolute top-3 right-3 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-red-50 hover:border-red-200 transition-colors z-10"
                    title="Убрать из избранных"
                  >
                    <Heart className="w-4 h-4 fill-red-400 text-red-400" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reviews">
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <Star className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-700 font-semibold">Отзывы появятся здесь</p>
            <p className="text-slate-500 text-sm mt-1">После выполнения заказа вы сможете оставить отзыв мастеру</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
