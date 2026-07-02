import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/index";
import { serviceRequests } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getRequests } from "@/lib/db/queries";
import { createAdminLog } from "@/lib/db/admin-queries";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") ?? "";
  const city = searchParams.get("city") ?? "";
  const status = searchParams.get("status") ?? "";
  const urgency = searchParams.get("urgency") ?? "";

  try {
    const all = await getRequests();
    let filtered = all;

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (r) => r.title.toLowerCase().includes(q) || r.authorName.toLowerCase().includes(q) || r.categoryName.toLowerCase().includes(q)
      );
    }
    if (city) filtered = filtered.filter((r) => r.city === city);
    if (status) filtered = filtered.filter((r) => r.status === status);
    if (urgency) filtered = filtered.filter((r) => r.urgency === urgency);

    return NextResponse.json({ data: filtered, total: filtered.length });
  } catch {
    return NextResponse.json({ data: [], total: 0 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;
    if (!id || !status) return NextResponse.json({ error: "id и status обязательны" }, { status: 400 });
    await db.update(serviceRequests).set({ status }).where(eq(serviceRequests.id, id));
    await createAdminLog({ action: "request_status", targetType: "request", targetId: id, description: `Статус заявки изменён на ${status}` });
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
    await db.delete(serviceRequests).where(eq(serviceRequests.id, id));
    await createAdminLog({ action: "delete_request", targetType: "request", targetId: id, level: "warning" });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, fallback: true });
  }
}
