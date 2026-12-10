import { NextRequest, NextResponse } from "next/server";
import { getAllDisasterStatuses, updateDisasterStatus } from "@/lib/data-store";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const statuses = await getAllDisasterStatuses();
  return NextResponse.json({ statuses });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "ID status bencana wajib diisi." }, { status: 400 });
    }
    const { id, ...patch } = body;
    const updated = await updateDisasterStatus(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Data status tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ status: updated });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal memperbarui status bencana." },
      { status: 500 }
    );
  }
}
