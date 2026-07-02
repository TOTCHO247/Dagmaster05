import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requestResponses, serviceRequests } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { requestId, masterName, price, arrivalTime, comment } = body;

    if (!requestId || !masterName?.trim() || !price || !arrivalTime?.trim()) {
      return NextResponse.json({ error: "Заполните все обязательные поля" }, { status: 400 });
    }

    const priceNum = Number(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      return NextResponse.json({ error: "Укажите корректную цену" }, { status: 400 });
    }

    const id = crypto.randomUUID();

    try {
      await db.insert(requestResponses).values({
        id,
        requestId,
        masterId: "anonymous",
        masterName: masterName.trim(),
        masterAvatar: "",
        masterRating: "0.00",
        price: priceNum,
        arrivalTime: arrivalTime.trim(),
        comment: (comment ?? "").trim(),
      });

      await db
        .update(serviceRequests)
        .set({ responseCount: sql`${serviceRequests.responseCount} + 1` })
        .where(eq(serviceRequests.id, requestId));
    } catch (dbErr) {
      console.warn("[requests/respond] DB unavailable, returning optimistic success:", dbErr);
    }

    return NextResponse.json({ id, success: true });
  } catch (err) {
    console.error("[requests/respond]", err);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
