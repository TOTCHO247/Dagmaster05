import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serviceRequests } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { requestId, masterId } = await req.json();
    if (!requestId || !masterId) {
      return NextResponse.json({ error: "requestId и masterId обязательны" }, { status: 400 });
    }
    await db.update(serviceRequests)
      .set({ selectedMasterId: masterId, status: "in_progress" })
      .where(eq(serviceRequests.id, requestId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[requests/select]", err);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
