"use client";

import Link from "next/link";
import { MapPin, Clock, Users, AlertCircle, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, timeAgo, pluralize } from "@/lib/utils";
import type { ServiceRequest } from "@/types";

interface RequestCardProps {
  request: ServiceRequest;
  onRespond?: (requestId: string) => void;
  showRespond?: boolean;
}

export function RequestCard({ request, onRespond, showRespond = true }: RequestCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
      {request.urgency === "urgent" && (
        <div className="bg-red-500 px-4 py-1.5 flex items-center gap-2">
          <AlertCircle className="h-3.5 w-3.5 text-white" />
          <span className="text-xs font-bold text-white uppercase tracking-wide">СРОЧНАЯ ЗАЯВКА</span>
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-slate-900 text-sm leading-tight flex-1">{request.title}</h3>
          <Link href={`/requests/${request.id}`}>
            <ChevronRight className="h-4 w-4 text-slate-400 hover:text-emerald-600 transition-colors shrink-0 mt-0.5" />
          </Link>
        </div>

        {/* Category & meta */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {request.categoryName && (
            <Badge variant="secondary" className="text-xs">
              {request.categoryName}
            </Badge>
          )}
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <MapPin className="h-3 w-3" />
            {request.city}{request.district ? `, ${request.district}` : ""}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Clock className="h-3 w-3" />
            {request.deadline}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-500 line-clamp-2 mb-3">{request.description}</p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {request.budget && (
              <span className="text-sm font-semibold text-emerald-700">
                до {formatPrice(request.budget)}
              </span>
            )}
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Users className="h-3 w-3" />
              <span>{pluralize(request.responseCount, "отклик", "отклика", "откликов")}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{timeAgo(request.createdAt)}</span>
            {showRespond && (
              <Button
                size="sm"
                className="text-xs h-8"
                variant={request.urgency === "urgent" ? "urgent" : "default"}
                onClick={() => onRespond?.(request.id)}
              >
                Откликнуться
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
