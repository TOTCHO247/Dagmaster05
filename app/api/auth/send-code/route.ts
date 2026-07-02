import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailVerifications } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { generateCode } from "@/lib/auth";
import { sendSystemEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Некорректный email" }, { status: 400 });
    }

    const code = generateCode();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const id = crypto.randomUUID();

    await db.delete(emailVerifications).where(eq(emailVerifications.email, email));
    await db.insert(emailVerifications).values({ id, email, code, expiresAt });

    await sendSystemEmail(
      email,
      "Код подтверждения — Мастер 05",
      `<h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#0f172a;">Код подтверждения</h2>
      <p style="color:#475569;line-height:1.7;margin:0 0 20px;">Введите этот код для завершения регистрации на Мастер 05:</p>
      <div style="text-align:center;margin:24px 0;">
        <span style="display:inline-block;background:#f0fdf4;border:2px solid #059669;border-radius:12px;padding:16px 32px;font-size:36px;font-weight:900;letter-spacing:8px;color:#065f46;">${code}</span>
      </div>
      <p style="color:#94a3b8;font-size:13px;margin:0;">Код действителен 15 минут. Если вы не регистрировались — проигнорируйте это письмо.</p>`,
    );

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[send-code]", e);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
