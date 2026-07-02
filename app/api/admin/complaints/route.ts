import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/index";
import { complaints } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getAdminComplaints, updateComplaintStatus, createAdminLog } from "@/lib/db/admin-queries";

export async function GET() {
  const data = await getAdminComplaints();
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, type, targetId, targetName, targetType, authorName, authorPhone, description } = body;
    if (!id || !authorName || !description) return NextResponse.json({ error: "Заполните обязательные поля" }, { status: 400 });
    await db.insert(complaints).values({ id, type: type ?? "other", targetId, targetName, targetType: targetType ?? "master", authorName, authorPhone, description, status: "new" });
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, adminComment } = body;
    if (!id || !status) return NextResponse.json({ error: "id и status обязательны" }, { status: 400 });
    await updateComplaintStatus(id, status, adminComment);
    await createAdminLog({ action: "complaint_status", targetType: "complaint", targetId: id, description: `Статус жалобы изменён на ${status}` });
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
    await db.delete(complaints).where(eq(complaints.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, fallback: true });
  }
}
