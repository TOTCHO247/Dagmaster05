import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { messages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const requestId = new URL(req.url).searchParams.get("requestId");
    if (!requestId) return NextResponse.json({ messages: [] });
    const rows = await db.select().from(messages)
      .where(eq(messages.requestId, requestId))
      .orderBy(messages.createdAt);
    return NextResponse.json({
      messages: rows.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })),
    });
  } catch (err) {
    console.error("[chat GET]", err);
    return NextResponse.json({ messages: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { requestId, senderName, senderRole, message } = await req.json();
    if (!requestId || !senderName || !senderRole || !message?.trim()) {
      return NextResponse.json({ error: "Заполните все поля" }, { status: 400 });
    }
    const id = crypto.randomUUID();
    await db.insert(messages).values({
      id,
      requestId,
      senderName,
      senderRole,
      message: message.trim(),
    });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("[chat POST]", err);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
