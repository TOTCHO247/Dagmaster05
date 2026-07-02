import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Введите email и пароль" }, { status: 400 });
    }

    const found = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);

    if (!found.length || !verifyPassword(password, found[0].passwordHash, found[0].passwordSalt)) {
      return NextResponse.json({ error: "Неверный email или пароль" }, { status: 401 });
    }

    const u = found[0];
    return NextResponse.json({
      ok: true,
      user: { id: u.id, email: u.email, name: u.name, city: u.city, role: u.role },
    });
  } catch (e) {
    console.error("[login]", e);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
