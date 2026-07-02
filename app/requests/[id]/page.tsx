export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Clock, Users, AlertCircle, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getRequestById } from "@/lib/db/queries";
import { formatPrice, pluralize } from "@/lib/utils";
import { RespondButton } from "./RespondButton";
import { ResponsesSection } from "./ResponsesSection";
import { ChatBox } from "./ChatBox";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function RequestDetailPage({ params }: Props) {
  const { id } = await params;
  const request = await getRequestById(id);
  if (!request) notFound();

  const allResponses = request.responses ?? [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6">
        <Link href="/" className="hover:text-emerald-600">Главная</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/requests" className="hover:text-emerald-600">Заявки</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-slate-700 truncate">{request.title}</span>
      </nav>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Request Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            {request.urgency === "urgent" && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2 mb-4">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm font-bold text-red-700">СРОЧНАЯ ЗАЯВКА</span>
              </div>
            )}

            <div className="flex items-start justify-between gap-3 mb-3">
              <h1 className="text-2xl font-extrabold text-slate-900">{request.title}</h1>
              <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                request.status === "open" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                request.status === "in_progress" ? "bg-blue-50 text-blue-700 border-blue-200" :
                "bg-slate-100 text-slate-600 border-slate-200"
              }`}>
                {request.status === "open" ? "Открыта" : request.status === "in_progress" ? "В работе" : "Завершена"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="secondary">{request.categoryName}</Badge>
              <div className="flex items-center gap-1 text-xs text-slate-500 bg-slate-50 rounded-full px-2.5 py-1">
                <MapPin className="h-3 w-3" />
                {request.city}{request.district ? `, ${request.district}` : ""}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500 bg-slate-50 rounded-full px-2.5 py-1">
                <Clock className="h-3 w-3" />
                {request.deadline}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500 bg-slate-50 rounded-full px-2.5 py-1">
                <Users className="h-3 w-3" />
                {pluralize(allResponses.length, "отклик", "отклика", "откликов")}
              </div>
            </div>

            <p className="text-slate-600 leading-relaxed mb-4">{request.description}</p>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-sm text-slate-500">
              <span>Заказчик: <strong className="text-slate-800">{request.authorName}</strong></span>
              {request.budget && (
                <span className="font-semibold text-emerald-600">Бюджет: до {formatPrice(request.budget)}</span>
              )}
            </div>
          </div>

          {/* Responses */}
          <div>
            <h2 className="font-bold text-slate-900 mb-4">
              Отклики мастеров ({allResponses.length})
            </h2>
            <ResponsesSection
              requestId={request.id}
              responses={allResponses}
              initialSelectedMasterId={request.selectedMasterId}
              isOwner={!!request.userId}
            />
          </div>

          {/* Chat */}
          <ChatBox requestId={request.id} />
        </div>

        <div>
          <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5 sticky top-20">
            <h3 className="font-bold text-slate-900 mb-3">Вы мастер?</h3>
            <p className="text-sm text-slate-600 mb-4">
              Откликнитесь на эту заявку и предложите свою цену и время.
            </p>
            <RespondButton requestId={request.id} />
            <Link href="/register/master">
              <Button variant="ghost" className="w-full text-sm">Зарегистрироваться как мастер</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
