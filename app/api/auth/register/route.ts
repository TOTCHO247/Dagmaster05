import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailVerifications, users } from "@/lib/db/schema";
import { eq, and, gt } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { email, firstName, lastName, city, password, code } = await req.json();

    if (!email || !firstName || !lastName || !password || !code) {
      return NextResponse.json({ error: "Заполните все поля" }, { status: 400 });
    }

    const verif = await db
      .select()
      .from(emailVerifications)
      .where(
        and(
          eq(emailVerifications.email, email),
          eq(emailVerifications.code, code),
          gt(emailVerifications.expiresAt, new Date()),
          eq(emailVerifications.used, false),
        ),
      )
      .limit(1);

    if (!verif.length) {
      return NextResponse.json({ error: "Неверный или устаревший код" }, { status: 400 });
    }

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length) {
      return NextResponse.json({ error: "Пользователь с таким email уже существует" }, { status: 400 });
    }

    const { hash, salt } = hashPassword(password);
    const id = crypto.randomUUID();
    const name = `${firstName.trim()} ${lastName.trim()}`;

    await db.insert(users).values({ id, email, name, city: city || null, passwordHash: hash, passwordSalt: salt });
    await db.update(emailVerifications).set({ used: true }).where(eq(emailVerifications.id, verif[0].id));

    return NextResponse.json({ ok: true, user: { id, email, name, city: city || null, role: "customer" } });
  } catch (e) {
    console.error("[register]", e);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
