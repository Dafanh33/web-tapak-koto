import { NextRequest, NextResponse } from "next/server";
import { getAllBookings, createBookingTicket } from "@/lib/data-store";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const bookings = await getAllBookings();
  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.destinationId || !body.visitorName || !body.visitorPhone || !body.visitDate) {
      return NextResponse.json(
        { error: "Destinasi, nama pengunjung, nomor HP, dan tanggal kunjungan wajib diisi." },
        { status: 400 }
      );
    }
    const ticket = await createBookingTicket({
      destinationId: body.destinationId,
      destinationName: body.destinationName || "Destinasi IV Koto",
      visitorName: body.visitorName,
      visitorEmail: body.visitorEmail || "-",
      visitorPhone: body.visitorPhone,
      visitDate: body.visitDate,
      quantity: Number(body.quantity) || 1,
      includeGuide: Boolean(body.includeGuide),
      includeWorkshop: Boolean(body.includeWorkshop),
      totalPrice: Number(body.totalPrice) || 0,
      notes: body.notes,
    });
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal memproses E-Ticket." },
      { status: 500 }
    );
  }
}
