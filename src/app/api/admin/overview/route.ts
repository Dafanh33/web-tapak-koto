import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getAllNagaris,
  getAllDestinations,
  getAllUmkmProducts,
  getAllDisasterStatuses,
  getAllCitizenReports,
  getAllBookings,
} from "@/lib/data-store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [nagaris, destinations, umkmProducts, disasterStatuses, citizenReports, bookings] =
    await Promise.all([
      getAllNagaris(),
      getAllDestinations(),
      getAllUmkmProducts(true),
      getAllDisasterStatuses(),
      getAllCitizenReports(),
      getAllBookings(),
    ]);

  const totalUmkmTurnover = umkmProducts.reduce(
    (sum, p) => sum + p.price * p.salesCount,
    0
  );
  const totalVisitors = destinations.reduce((sum, d) => sum + d.visitorCount, 0);
  const pendingUmkm = umkmProducts.filter((p) => !p.isVerified).length;
  const activeReports = citizenReports.filter((r) => r.status !== "SELESAI").length;

  return NextResponse.json({
    user: session,
    stats: {
      totalUmkmTurnover,
      totalVisitors,
      pendingUmkm,
      activeReports,
      totalBookings: bookings.length,
      bookingRevenue: bookings.reduce((s, b) => s + b.totalPrice, 0),
    },
    nagaris,
    destinations,
    umkmProducts,
    disasterStatuses,
    citizenReports,
    bookings,
  });
}
