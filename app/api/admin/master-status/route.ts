import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { masters } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { ApprovalStatus } from "@/types";
import {
  mailMasterApproved,
  mailMasterRejected,
} from "@/lib/mail";

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { masterId, approvalStatus, phoneVerified, isVerified, whatsappClicked, plan } = body as {
      masterId: string;
      approvalStatus?: ApprovalStatus;
      phoneVerified?: boolean;
      isVerified?: boolean;
      whatsappClicked?: boolean;
      plan?: "free" | "start" | "pro" | "top";
    };

    if (!masterId) {
      return NextResponse.json({ error: "masterId required" }, { status: 400 });
    }

    const updates: Partial<typeof masters.$inferInsert> = {};
    if (approvalStatus !== undefined) updates.approvalStatus = approvalStatus;
    if (phoneVerified !== undefined) updates.phoneVerified = phoneVerified;
    if (isVerified !== undefined) updates.isVerified = isVerified;
    if (whatsappClicked !== undefined) updates.whatsappClicked = whatsappClicked;
    if (plan !== undefined) updates.plan = plan;

    let masterName = "Мастер";
    let masterEmail: string | undefined;

    try {
      const rows = await db.select({ name: masters.name }).from(masters).where(eq(masters.id, masterId)).limit(1);
      masterName = rows[0]?.name ?? "Мастер";
      await db.update(masters).set(updates).where(eq(masters.id, masterId));
    } catch (dbErr) {
      console.warn("[master-status] DB unavailable, returning optimistic success:", dbErr);
    }

    // Отправляем письмо мастеру если статус изменился
    if (approvalStatus === "approved") {
      mailMasterApproved({ masterEmail, masterName, masterId }).catch(console.error);
    } else if (approvalStatus === "rejected") {
      mailMasterRejected({ masterEmail, masterName }).catch(console.error);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[master-status]", err);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
