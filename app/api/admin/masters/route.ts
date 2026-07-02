import { NextRequest, NextResponse } from "next/server";
import { getAllMastersForAdmin } from "@/lib/db/queries";
import { db } from "@/lib/db/index";
import { masters } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createAdminLog } from "@/lib/db/admin-queries";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") ?? "";
  const city = searchParams.get("city") ?? "";
  const plan = searchParams.get("plan") ?? "";
  const status = searchParams.get("status") ?? "";

  try {
    const allMasters = await getAllMastersForAdmin();
    let filtered = allMasters;

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (m) => m.name.toLowerCase().includes(q) || m.phone.includes(q) || m.city.toLowerCase().includes(q)
      );
    }
    if (city) filtered = filtered.filter((m) => m.city === city);
    if (plan) filtered = filtered.filter((m) => m.plan === plan);
    if (status) filtered = filtered.filter((m) => m.approvalStatus === status);

    return NextResponse.json({ data: filtered, total: filtered.length });
  } catch {
    return NextResponse.json({ data: [], total: 0 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, action, value } = body as { id: string; action: string; value?: string | boolean };

    if (!id || !action) {
      return NextResponse.json({ error: "id и action обязательны" }, { status: 400 });
    }

    const updates: Partial<typeof masters.$inferInsert> = {};

    switch (action) {
      case "approve":
        updates.approvalStatus = "approved";
        break;
      case "reject":
        updates.approvalStatus = "rejected";
        break;
      case "block":
        updates.approvalStatus = "blocked";
        break;
      case "restore":
        updates.approvalStatus = "approved";
        break;
      case "verify":
        updates.isVerified = true;
        break;
      case "unverify":
        updates.isVerified = false;
        break;
      case "verify_phone":
        updates.phoneVerified = true;
        break;
      case "unverify_phone":
        updates.phoneVerified = false;
        break;
      case "set_plan":
        if (value && typeof value === "string") {
          updates.plan = value as "free" | "start" | "pro" | "top";
          updates.isPro = value === "pro" || value === "top";
        }
        break;
      default:
        return NextResponse.json({ error: "Неизвестное действие" }, { status: 400 });
    }

    await db.update(masters).set(updates).where(eq(masters.id, id));

    await createAdminLog({
      action,
      targetType: "master",
      targetId: id,
      description: `Действие "${action}" применено к мастеру ${id}`,
      level: action === "block" ? "warning" : "info",
    });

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
    await db.delete(masters).where(eq(masters.id, id));
    await createAdminLog({ action: "delete_master", targetType: "master", targetId: id, level: "warning" });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, fallback: true });
  }
}
