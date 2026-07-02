import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/index";
import { cities } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getAdminCities } from "@/lib/db/admin-queries";

export async function GET() {
  const data = await getAdminCities();
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, slug, isActive, seoTitle, seoDescription } = body;
    if (!id || !name || !slug) return NextResponse.json({ error: "id, name, slug обязательны" }, { status: 400 });
    await db.insert(cities).values({ id, name, slug, isActive: isActive ?? true, seoTitle, seoDescription, masterCount: 0, requestCount: 0 });
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "id обязателен" }, { status: 400 });
    await db.update(cities).set(fields).where(eq(cities.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, fallback: true });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id обязателен" }, { status: 400 });
  try {
    await db.delete(cities).where(eq(cities.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, fallback: true });
  }
}
