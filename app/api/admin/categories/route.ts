import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/index";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getCategories } from "@/lib/db/queries";

export async function GET() {
  const data = await getCategories();
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, slug, icon, description, color, priceFrom, masterCount } = body;
    if (!id || !name || !slug) {
      return NextResponse.json({ error: "id, name и slug обязательны" }, { status: 400 });
    }
    await db.insert(categories).values({ id, name, slug, icon: icon ?? "Wrench", description: description ?? "", color: color ?? "", priceFrom: priceFrom ?? 0, masterCount: masterCount ?? 0 });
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
    await db.update(categories).set(fields).where(eq(categories.id, id));
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id обязателен" }, { status: 400 });
  try {
    await db.delete(categories).where(eq(categories.id, id));
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
