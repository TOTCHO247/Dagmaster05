import { NextRequest, NextResponse } from "next/server";
import { mailSupportRequest } from "@/lib/mail";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone, email, topic, message } = body;

    if (!name?.trim() || !topic?.trim() || !message?.trim()) {
      return NextResponse.json({ error: "Заполните все обязательные поля" }, { status: 400 });
    }

    await mailSupportRequest({
      name: name.trim(),
      phone: phone?.trim(),
      email: email?.trim(),
      topic: topic.trim(),
      message: message.trim(),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[support]", err);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
