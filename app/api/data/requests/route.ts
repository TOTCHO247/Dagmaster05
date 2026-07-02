import { NextRequest, NextResponse } from "next/server";
import { getRequests } from "@/lib/db/queries";

export async function GET(req: NextRequest) {
  const userId = new URL(req.url).searchParams.get("userId") ?? undefined;
  const requests = await getRequests(userId);
  return NextResponse.json({ requests });
}
