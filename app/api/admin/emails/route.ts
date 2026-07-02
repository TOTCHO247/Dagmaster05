import { NextResponse } from "next/server";
import { getAdminEmailLogs } from "@/lib/db/admin-queries";

export async function GET() {
  const data = await getAdminEmailLogs(200);
  return NextResponse.json({ data });
}
