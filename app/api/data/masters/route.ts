import { NextResponse } from "next/server";
import { getMasters } from "@/lib/db/queries";

export async function GET() {
  const masters = await getMasters();
  return NextResponse.json({ masters });
}
