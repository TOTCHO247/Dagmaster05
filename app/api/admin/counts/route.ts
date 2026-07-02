import { NextResponse } from "next/server";
import { getSidebarCounts } from "@/lib/db/admin-queries";

export async function GET() {
  const counts = await getSidebarCounts();
  return NextResponse.json(counts);
}
