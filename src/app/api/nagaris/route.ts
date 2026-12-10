import { NextResponse } from "next/server";
import { getAllNagaris } from "@/lib/data-store";

export async function GET() {
  const nagaris = await getAllNagaris();
  return NextResponse.json({ nagaris });
}
