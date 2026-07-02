import { NextRequest, NextResponse } from "next/server";
import { sendSystemEmail, sendSupportEmail, EMAILS } from "@/lib/mail";

export async function POST(req: NextRequest) {
  const adminPass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;
  const body = await req.json().catch(() => ({}));

  if (body.password !== adminPass) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const type: string = body.type ?? "noreply";
  const to: string = body.to ?? EMAILS.support;

  let result;
  if (type === "support") {
    result = await sendSupportEmail(to, "Тестовое письмо от support@ — Dagmaster05",
      `<p style="color:#475569;">Это тестовое письмо от <strong>support@dagmaster05.ru</strong>.</p>
       <p style="color:#475569;">Если вы получили его — SMTP работает корректно.</p>`
    );
  } else {
    result = await sendSystemEmail(to, "Тестовое письмо от no-reply@ — Dagmaster05",
      `<p style="color:#475569;">Это тестовое письмо от <strong>no-reply@dagmaster05.ru</strong>.</p>
       <p style="color:#475569;">Если вы получили его — SMTP работает корректно.</p>`
    );
  }

  return NextResponse.json(result);
}
