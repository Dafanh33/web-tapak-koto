import { NextRequest, NextResponse } from "next/server";
import {
  getAllCitizenReports,
  createCitizenReport,
  updateCitizenReport,
} from "@/lib/data-store";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const reports = await getAllCitizenReports();
  return NextResponse.json({ reports });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.reporterName || !body.nagariName || !body.category || !body.description) {
      return NextResponse.json(
        { error: "Nama pelapor, nagari, kategori, dan deskripsi wajib diisi." },
        { status: 400 }
      );
    }
    const report = await createCitizenReport({
      reporterName: body.reporterName,
      reporterPhone: body.reporterPhone || "-",
      nagariId: body.nagariId || null,
      nagariName: body.nagariName,
      category: body.category,
      severity: body.severity || "Sedang",
      locationDetail: body.locationDetail || "Sekitar jalur utama nagari",
      description: body.description,
      latitude: body.latitude ? Number(body.latitude) : null,
      longitude: body.longitude ? Number(body.longitude) : null,
    });
    return NextResponse.json({ report }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal mengirim laporan lapangan." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "ID laporan wajib diisi." }, { status: 400 });
    }
    const updated = await updateCitizenReport(body.id, {
      status: body.status,
      adminNote: body.adminNote,
    });
    if (!updated) {
      return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ report: updated });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal memperbarui laporan." },
      { status: 500 }
    );
  }
}
