import { NextResponse } from "next/server";
import { getAdminLogs } from "@/lib/db/admin-queries";

export async function GET() {
  const data = await getAdminLogs(200);
  return NextResponse.json({ data });
}
