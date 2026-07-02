"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/ui/star-rating";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import type { RequestResponse } from "@/types";

interface Props {
  requestId: string;
  responses: RequestResponse[];
  initialSelectedMasterId?: string;
  isOwner: boolean;
}

function toast(msg: string, ok = true) {
  const el = document.createElement("div");
  el.className = `fixed bottom-5 right-5 z-[200] px-4 py-3 rounded-xl text-sm font-medium shadow-lg ${ok ? "bg-emerald-600" : "bg-red-600"} text-white`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export function ResponsesSection({ requestId, responses, initialSelectedMasterId, isOwner }: Props) {
  const [selectedMasterId, setSelectedMasterId] = useState(initialSelectedMasterId);
  const [loading, setLoading] = useState<string | null>(null);

  const selectMaster = async (masterId: string, masterName: string) => {
    if (!isOwner) { toast("Только заказчик может выбрать мастера", false); return; }
    if (selectedMasterId) { toast("Мастер уже выбран", false); return; }
    setLoading(masterId);
    try {
      const res = await fetch("/api/requests/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, masterId }),
      });
      if (!res.ok) throw new Error();
      setSelectedMasterId(masterId);
      toast(`Мастер ${masterName} выбран!`);
    } catch {
      toast("Ошибка. Попробуйте ещё раз.", false);
    } finally {
      setLoading(null);
    }
  };

  if (responses.length === 0) {
    return (
      <p className="text-slate-500 text-sm py-4">Откликов пока нет. Мастера увидят вашу заявку и предложат цену.</p>
    );
  }

  return (
    <div className="space-y-3">
      {responses.map((resp) => {
        const isSelected = selectedMasterId === resp.masterId;
        const isOther = !!selectedMasterId && !isSelected;
        return (
          <div
            key={resp.id}
            className={`bg-white rounded-2xl border p-4 shadow-sm transition-all ${
              isSelected ? "border-emerald-400 ring-1 ring-emerald-400" : "border-slate-200 hover:shadow-md"
            } ${isOther ? "opacity-50" : ""}`}
          >
            <div className="flex items-start gap-3">
              <Avatar className="h-12 w-12 shrink-0">
                <AvatarImage src={resp.masterAvatar} alt={resp.masterName} />
                <AvatarFallback>{resp.masterName[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{resp.masterName}</p>
                    <StarRating rating={resp.masterRating} size="sm" />
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-emerald-600">{formatPrice(resp.price)}</p>
                    <p className="text-xs text-slate-400">{resp.arrivalTime}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{resp.comment}</p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {isSelected ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      Выбран
                    </div>
                  ) : (
                    isOwner && !selectedMasterId && (
                      <Button
                        size="sm"
                        className="text-xs flex-1"
                        disabled={!!loading}
                        onClick={() => selectMaster(resp.masterId, resp.masterName)}
                      >
                        {loading === resp.masterId ? "Выбираем..." : "Выбрать мастера"}
                      </Button>
                    )
                  )}
                  <Link href={`/masters/${resp.masterId}`}>
                    <Button size="sm" variant="outline" className="text-xs">Профиль</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
