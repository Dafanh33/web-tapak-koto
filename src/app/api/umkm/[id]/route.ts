import { NextRequest, NextResponse } from "next/server";
import { updateUmkmProduct, deleteUmkmProduct } from "@/lib/data-store";
import { getAdminSession } from "@/lib/auth";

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
  const updated = await updateUmkmProduct(id, body);
  if (!updated) {
    return NextResponse.json({ error: "Produk UMKM tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ product: updated });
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
  const ok = await deleteUmkmProduct(id);
  if (!ok) {
    return NextResponse.json({ error: "Produk UMKM tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
