import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db.select({
      id: users.id,
      email: users.email,
      name: users.name,
      city: users.city,
      role: users.role,
      createdAt: users.createdAt,
    }).from(users).orderBy(users.createdAt);
    return NextResponse.json({ users: rows.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })) });
  } catch (e) {
    console.error("[admin/users]", e);
    return NextResponse.json({ users: [] });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await db.delete(users).where(eq(users.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[admin/users DELETE]", e);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
