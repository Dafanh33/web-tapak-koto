import { NextRequest, NextResponse } from "next/server";
import { getAllUmkmProducts, createUmkmProduct } from "@/lib/data-store";
import { getAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "true";
  const session = includeAll ? await getAdminSession() : null;
  const products = await getAllUmkmProducts(Boolean(session && includeAll));
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.artisanName || !body.artisanPhone || !body.nagariId) {
      return NextResponse.json(
        { error: "Nama produk, pengrajin, nomor WhatsApp, dan Nagari wajib diisi." },
        { status: 400 }
      );
    }
    const session = await getAdminSession();
    const created = await createUmkmProduct({
      ...body,
      // Auto-verified if created by logged-in admin; citizen self-registrations await verification
      isVerified: session ? Boolean(body.isVerified ?? true) : false,
    });
    return NextResponse.json(
      {
        product: created,
        message: created.isVerified
          ? "Produk UMKM berhasil ditambahkan."
          : "Pendaftaran UMKM Anda berhasil dikirim! Tim KKN & Admin Nagari akan segera memverifikasi.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal mendaftarkan UMKM." },
      { status: 500 }
    );
  }
}
