import { NextRequest, NextResponse } from "next/server";
import {
  getDestinationBySlug,
  updateDestination,
  deleteDestination,
} from "@/lib/data-store";
import { getAdminSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const destination = await getDestinationBySlug(id);
  if (!destination) {
    return NextResponse.json({ error: "Destinasi tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ destination });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const updated = await updateDestination(id, body);
  if (!updated) {
    return NextResponse.json({ error: "Destinasi tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ destination: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const ok = await deleteDestination(id);
  if (!ok) {
    return NextResponse.json({ error: "Destinasi tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
