import { NextRequest, NextResponse } from "next/server";
import { getAllDestinations, createDestination } from "@/lib/data-store";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const destinations = await getAllDestinations();
  return NextResponse.json({ destinations });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized. Silakan login admin." }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body.name || !body.nagariId || !body.category) {
      return NextResponse.json({ error: "Nama, nagari, dan kategori wajib diisi." }, { status: 400 });
    }
    const created = await createDestination(body);
    return NextResponse.json({ destination: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal menambah destinasi." },
      { status: 500 }
    );
  }
}
