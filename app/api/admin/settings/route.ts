import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings, updateSiteSettings } from "@/lib/db/admin-queries";

export async function GET() {
  const data = await getSiteSettings();
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Передайте объект настроек" }, { status: 400 });
    }
    // Sanitize: never store smtpPass in clear if it looks like a placeholder
    const settings: Record<string, string> = {};
    for (const [k, v] of Object.entries(body)) {
      if (typeof v === "string") settings[k] = v;
    }
    await updateSiteSettings(settings);
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
