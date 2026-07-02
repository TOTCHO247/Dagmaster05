"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MessageSquare, ArrowRight } from "lucide-react";
import type { ServiceRequest } from "@/types";

export default function MessagesPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ name: string; role: string; id?: string } | null>(null);

  useEffect(() => {
    let userId: string | null = null;
    try {
      const s = localStorage.getItem("dagmaster_user");
      if (s) {
        const u = JSON.parse(s);
        setUser(u);
        userId = u.id ?? null;
      }
    } catch { /* ignore */ }

    fetch(`/api/data/requests${userId ? `?userId=${userId}` : ""}`)
      .then((r) => r.json())
      .then((d) => { setRequests(d.requests ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (!user && !loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <MessageSquare className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-600 font-semibold">Войдите, чтобы просматривать сообщения</p>
        <Link href="/" className="text-emerald-600 text-sm hover:underline mt-2 inline-block">На главную</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Сообщения</h1>

      {loading ? (
        <div className="text-slate-400 text-sm">Загрузка...</div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <MessageSquare className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-700 font-semibold">Нет активных чатов</p>
          <p className="text-slate-500 text-sm mt-1">Чаты создаются автоматически при отклике мастера</p>
          <Link href="/create-request" className="mt-4 inline-block text-emerald-600 text-sm font-medium hover:underline">
            Создать заявку →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <Link key={req.id} href={`/requests/${req.id}#chat`}>
              <div className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md hover:border-emerald-200 transition-all flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                    <MessageSquare className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{req.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {req.categoryName} · {req.city}
                      {req.responses && req.responses.length > 0 && ` · ${req.responses.length} отклик(ов)`}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
