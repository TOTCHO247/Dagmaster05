import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serviceRequests, categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  mailCustomerRequestCreated,
  mailAdminNewRequest,
} from "@/lib/mail";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title, categoryId, city, district,
      urgency, deadline, description,
      budget, name, email, phone, whatsapp, userId,
    } = body;

    if (!title?.trim() || !categoryId || !city || !description?.trim() || !name?.trim()) {
      return NextResponse.json({ error: "Заполните все обязательные поля" }, { status: 400 });
    }

    let categoryName = "Другое";
    try {
      const catRows = await db.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
      categoryName = catRows[0]?.name ?? "Другое";
    } catch { /* no db locally */ }

    const id = crypto.randomUUID();

    await db.insert(serviceRequests).values({
        id,
        title: title.trim(),
        categoryId,
        categoryName,
        city,
        district: district?.trim() || null,
        urgency: urgency === "urgent" ? "urgent" : "normal",
        deadline: deadline ?? "сегодня",
        description: description.trim(),
        budget: budget ? Number(budget) : null,
        status: "open",
        responseCount: 0,
        authorName: name.trim(),
        userId: userId ?? null,
    });

    const customerEmail: string | undefined = email?.trim() || undefined;

    Promise.all([
      mailCustomerRequestCreated({
        customerEmail,
        customerName: name.trim(),
        requestTitle: title.trim(),
        requestId: id,
      }),
      mailAdminNewRequest({
        id,
        authorName: name.trim(),
        phone: phone?.trim(),
        whatsapp: whatsapp?.trim(),
        city,
        categoryName,
        description: description.trim(),
        budget: budget ? Number(budget) : undefined,
        urgency: urgency ?? "normal",
      }),
    ]).catch((err) => console.error("[requests/create] mail error:", err));

    return NextResponse.json({ id, success: true });
  } catch (err) {
    console.error("[requests/create]", err);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
