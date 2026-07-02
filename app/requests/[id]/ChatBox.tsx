"use client";

import { useState, useEffect, useRef } from "react";
import { Send, MessageSquare, ChevronDown, ChevronUp } from "lucide-react";
import type { ChatMessage } from "@/types";

interface Props {
  requestId: string;
}

function timeStr(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) +
    " " + d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
}

export function ChatBox({ requestId }: Props) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem("dagmaster_user");
      if (s) setUser(JSON.parse(s));
    } catch { /* ignore */ }
  }, []);

  const fetchMsgs = async () => {
    try {
      const res = await fetch(`/api/chat?requestId=${requestId}`);
      const data = await res.json();
      setMsgs(data.messages ?? []);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    if (!open) return;
    fetchMsgs();
    const interval = setInterval(fetchMsgs, 5000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, requestId]);

  useEffect(() => {
    if (open) setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [msgs, open]);

  const send = async () => {
    if (!text.trim() || !user) return;
    setSending(true);
    try {
      await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          senderName: user.name,
          senderRole: user.role === "master" ? "master" : "customer",
          message: text.trim(),
        }),
      });
      setText("");
      await fetchMsgs();
    } catch { /* ignore */ } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-emerald-600" />
          <span className="font-semibold text-slate-900">Чат по заявке</span>
          {msgs.length > 0 && (
            <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {msgs.length}
            </span>
          )}
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
      </button>

      {open && (
        <div className="border-t border-slate-100">
          <div className="h-72 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {msgs.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-8">Сообщений пока нет. Напишите первым!</p>
            ) : (
              msgs.map((m) => {
                const isMe = user?.name === m.senderName;
                return (
                  <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                      isMe ? "bg-emerald-600 text-white rounded-br-sm" : "bg-white border border-slate-200 text-slate-900 rounded-bl-sm"
                    }`}>
                      {!isMe && (
                        <p className={`text-[11px] font-semibold mb-0.5 ${m.senderRole === "master" ? "text-emerald-600" : "text-blue-600"}`}>
                          {m.senderName} · {m.senderRole === "master" ? "Мастер" : "Заказчик"}
                        </p>
                      )}
                      <p className="text-sm leading-snug">{m.message}</p>
                      <p className={`text-[10px] mt-1 ${isMe ? "text-emerald-200" : "text-slate-400"}`}>{timeStr(m.createdAt)}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {user ? (
            <div className="flex items-center gap-2 p-3 border-t border-slate-100 bg-white">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
                placeholder="Написать сообщение..."
                className="flex-1 text-sm border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-400 text-slate-900"
              />
              <button
                onClick={send}
                disabled={sending || !text.trim()}
                className="h-9 w-9 flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 rounded-xl transition-colors shrink-0"
              >
                <Send className="h-4 w-4 text-white" />
              </button>
            </div>
          ) : (
            <p className="text-center text-slate-400 text-sm py-3 border-t border-slate-100">
              Войдите, чтобы написать сообщение
            </p>
          )}
        </div>
      )}
    </div>
  );
}
