import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/index";
import { reviews } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getAdminReviews, setReviewStatus, createAdminLog } from "@/lib/db/admin-queries";

export async function GET() {
  const data = await getAdminReviews();
  return NextResponse.json({ data });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;
    if (!id || !status) return NextResponse.json({ error: "id и status обязательны" }, { status: 400 });
    await setReviewStatus(id, status);
    await createAdminLog({ action: "review_status", targetType: "review", targetId: id, description: `Статус отзыва изменён на ${status}` });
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
    await db.delete(reviews).where(eq(reviews.id, id));
    await createAdminLog({ action: "delete_review", targetType: "review", targetId: id, level: "warning" });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, fallback: true });
  }
}
