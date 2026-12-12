import { prisma, hasRealDatabaseUrl } from "./prisma";
import {
  NAGARI_SEED,
  DESTINATION_SEED,
  UMKM_SEED,
  DISASTER_STATUS_SEED,
  CITIZEN_REPORTS_SEED,
  BOOKING_TICKETS_SEED,
  type NagariSeed,
  type DestinationSeed,
  type UmkmProductSeed,
  type DisasterStatusSeed,
  type CitizenReportSeed,
  type BookingTicketSeed,
  type DestinationReview,
} from "./seed-data";

interface MemoryStore {
  nagaris: NagariSeed[];
  destinations: DestinationSeed[];
  umkmProducts: UmkmProductSeed[];
  disasterStatuses: DisasterStatusSeed[];
  citizenReports: CitizenReportSeed[];
  bookingTickets: BookingTicketSeed[];
}

const globalStore = globalThis as unknown as {
  __tapakKotoStoreV4?: MemoryStore;
};

function getMemoryStore(): MemoryStore {
  if (!globalStore.__tapakKotoStoreV4) {
    globalStore.__tapakKotoStoreV4 = {
      nagaris: structuredClone(NAGARI_SEED),
      destinations: structuredClone(DESTINATION_SEED),
      umkmProducts: structuredClone(UMKM_SEED),
      disasterStatuses: structuredClone(DISASTER_STATUS_SEED),
      citizenReports: structuredClone(CITIZEN_REPORTS_SEED),
      bookingTickets: structuredClone(BOOKING_TICKETS_SEED),
    };
  }
  return globalStore.__tapakKotoStoreV4;
}

async function withDbFallback<T>(
  dbFn: () => Promise<T>,
  fallbackFn: () => T
): Promise<T> {
  if (!hasRealDatabaseUrl()) {
    return fallbackFn();
  }
  try {
    return await dbFn();
  } catch (err) {
    console.warn("[TapakKoto DB] Falling back to in-memory store:", (err as Error).message);
    return fallbackFn();
  }
}

function parseReviews(jsonStr: string | null | undefined): DestinationReview[] {
  if (!jsonStr) return [];
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// ==========================================
// NAGARI
// ==========================================
export async function getAllNagaris(): Promise<NagariSeed[]> {
  return withDbFallback(
    async () => {
      const rows = await prisma.nagari.findMany({ orderBy: { name: "asc" } });
      if (rows.length === 0) return getMemoryStore().nagaris;
      return rows.map((r) => {
        const seedMatch = NAGARI_SEED.find((n) => n.slug === r.slug);
        return {
          ...r,
          elevationRange: seedMatch?.elevationRange,
          disasterRisk: r.disasterRisk as NagariSeed["disasterRisk"],
        };
      });
    },
    () => getMemoryStore().nagaris
  );
}

// ==========================================
// DESTINATIONS
// ==========================================
function normalizeDestCategory(cat: string): DestinationSeed["category"] {
  if (cat === "Wisata Alam & Ngarai") return "Wisata Alam";
  return cat as DestinationSeed["category"];
}

export async function getAllDestinations(): Promise<DestinationSeed[]> {
  return withDbFallback(
    async () => {
      const rows = await prisma.destination.findMany({
        orderBy: [{ isFeatured: "desc" }, { visitorCount: "desc" }],
      });
      if (rows.length === 0) return getMemoryStore().destinations;
      return rows.map((r) => ({
        ...r,
        category: normalizeDestCategory(r.category),
        roadAccessStatus: r.roadAccessStatus as DestinationSeed["roadAccessStatus"],
        reviews: parseReviews(r.reviewsJson),
      }));
    },
    () => getMemoryStore().destinations
  );
}

export async function getDestinationBySlug(slug: string): Promise<DestinationSeed | null> {
  return withDbFallback(
    async () => {
      const r = await prisma.destination.findUnique({ where: { slug } });
      if (!r) return getMemoryStore().destinations.find((d) => d.slug === slug) ?? null;
      return {
        ...r,
        category: normalizeDestCategory(r.category),
        roadAccessStatus: r.roadAccessStatus as DestinationSeed["roadAccessStatus"],
        reviews: parseReviews(r.reviewsJson),
      };
    },
    () => getMemoryStore().destinations.find((d) => d.slug === slug) ?? null
  );
}

export async function createDestination(input: {
  name: string;
  category: DestinationSeed["category"];
  nagariId: string;
  nagariName: string;
  shortDesc: string;
  description: string;
  history?: string;
  ticketPrice: number;
  guidePrice?: number;
  workshopPrice?: number;
  workshopName?: string | null;
  openHours?: string;
  facilities?: string[];
  roadAccessStatus?: DestinationSeed["roadAccessStatus"];
  roadNote?: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
}): Promise<DestinationSeed> {
  const slug =
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString(36).slice(-4);

  const newDest: DestinationSeed = {
    id: `dest-${Date.now().toString(36)}`,
    slug,
    name: input.name,
    category: input.category,
    nagariId: input.nagariId,
    nagariName: input.nagariName,
    shortDesc: input.shortDesc,
    description: input.description,
    history: input.history || "Destinasi unggulan yang dikembangkan bersama masyarakat Nagari IV Koto.",
    ticketPrice: Number(input.ticketPrice) || 0,
    guidePrice: Number(input.guidePrice) || 75000,
    workshopPrice: Number(input.workshopPrice) || 0,
    workshopName: input.workshopName || null,
    openHours: input.openHours || "08:00 - 17:00 WIB",
    facilities: input.facilities?.length ? input.facilities : ["Area Parkir", "Mushola", "Pos Informasi"],
    roadAccessStatus: input.roadAccessStatus || "Aman",
    roadNote: input.roadNote || "Akses jalan baik untuk kendaraan roda dua dan empat.",
    rating: 4.8,
    reviewCount: 1,
    visitorCount: 120,
    latitude: Number(input.latitude) || -0.315,
    longitude: Number(input.longitude) || 100.354,
    imageUrl: input.imageUrl || "/images/hero-ngarai.jpg",
    gallery: [input.imageUrl || "/images/hero-ngarai.jpg"],
    isFeatured: false,
    reviews: [],
  };

  return withDbFallback(
    async () => {
      const created = await prisma.destination.create({
        data: {
          slug: newDest.slug,
          name: newDest.name,
          category: newDest.category,
          nagariId: newDest.nagariId,
          nagariName: newDest.nagariName,
          shortDesc: newDest.shortDesc,
          description: newDest.description,
          history: newDest.history,
          ticketPrice: newDest.ticketPrice,
          guidePrice: newDest.guidePrice,
          workshopPrice: newDest.workshopPrice,
          workshopName: newDest.workshopName,
          openHours: newDest.openHours,
          facilities: newDest.facilities,
          roadAccessStatus: newDest.roadAccessStatus,
          roadNote: newDest.roadNote,
          latitude: newDest.latitude,
          longitude: newDest.longitude,
          imageUrl: newDest.imageUrl,
          gallery: newDest.gallery,
          reviewsJson: "[]",
        },
      });
      return {
        ...created,
        category: created.category as DestinationSeed["category"],
        roadAccessStatus: created.roadAccessStatus as DestinationSeed["roadAccessStatus"],
        reviews: [],
      };
    },
    () => {
      getMemoryStore().destinations.unshift(newDest);
      return newDest;
    }
  );
}

export async function updateDestination(
  id: string,
  patch: Partial<DestinationSeed>
): Promise<DestinationSeed | null> {
  return withDbFallback(
    async () => {
      const { reviews, ...rest } = patch;
      const updated = await prisma.destination.update({
        where: { id },
        data: {
          ...rest,
          ...(reviews ? { reviewsJson: JSON.stringify(reviews) } : {}),
        },
      });
      return {
        ...updated,
        category: updated.category as DestinationSeed["category"],
        roadAccessStatus: updated.roadAccessStatus as DestinationSeed["roadAccessStatus"],
        reviews: parseReviews(updated.reviewsJson),
      };
    },
    () => {
      const store = getMemoryStore();
      const idx = store.destinations.findIndex((d) => d.id === id);
      if (idx === -1) return null;
      store.destinations[idx] = { ...store.destinations[idx], ...patch };
      return store.destinations[idx];
    }
  );
}

export async function deleteDestination(id: string): Promise<boolean> {
  return withDbFallback(
    async () => {
      await prisma.destination.delete({ where: { id } });
      return true;
    },
    () => {
      const store = getMemoryStore();
      const before = store.destinations.length;
      store.destinations = store.destinations.filter((d) => d.id !== id);
      return store.destinations.length < before;
    }
  );
}

// ==========================================
// UMKM PRODUCTS
// ==========================================
export async function getAllUmkmProducts(includeUnverified = false): Promise<UmkmProductSeed[]> {
  return withDbFallback(
    async () => {
      const rows = await prisma.umkmProduct.findMany({
        where: includeUnverified ? undefined : { isVerified: true },
        orderBy: [{ isFeatured: "desc" }, { salesCount: "desc" }],
      });
      if (rows.length === 0) {
        return includeUnverified
          ? getMemoryStore().umkmProducts
          : getMemoryStore().umkmProducts.filter((p) => p.isVerified);
      }
      return rows.map((r) => ({
        ...r,
        category: r.category as UmkmProductSeed["category"],
      }));
    },
    () =>
      includeUnverified
        ? getMemoryStore().umkmProducts
        : getMemoryStore().umkmProducts.filter((p) => p.isVerified)
  );
}

export async function getUmkmBySlug(slug: string): Promise<UmkmProductSeed | null> {
  return withDbFallback(
    async () => {
      const r = await prisma.umkmProduct.findUnique({ where: { slug } });
      if (!r) return getMemoryStore().umkmProducts.find((p) => p.slug === slug) ?? null;
      return {
        ...r,
        category: r.category as UmkmProductSeed["category"],
      };
    },
    () => getMemoryStore().umkmProducts.find((p) => p.slug === slug) ?? null
  );
}

export async function createUmkmProduct(input: {
  name: string;
  category: UmkmProductSeed["category"];
  nagariId: string;
  nagariName: string;
  artisanName: string;
  artisanRole?: string;
  artisanPhone: string;
  artisanStory?: string;
  resilienceStory?: string;
  price: number;
  unit?: string;
  stock?: number;
  specs?: string[];
  description: string;
  imageUrl?: string;
  isVerified?: boolean;
}): Promise<UmkmProductSeed> {
  const slug =
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString(36).slice(-4);

  const item: UmkmProductSeed = {
    id: `umkm-${Date.now().toString(36)}`,
    slug,
    name: input.name,
    category: input.category,
    nagariId: input.nagariId,
    nagariName: input.nagariName,
    artisanName: input.artisanName,
    artisanRole: input.artisanRole || "Pelaku UMKM Nagari IV Koto",
    artisanPhone: input.artisanPhone.replace(/^0/, "62").replace(/[^0-9]/g, ""),
    artisanStory:
      input.artisanStory ||
      "Usaha keluarga asli Nagari Kecamatan IV Koto yang mengutamakan bahan lokal berkualitas tinggi.",
    resilienceStory:
      input.resilienceStory ||
      "Terus bertumbuh dan beradaptasi secara digital bersama program pemberdayaan UMKM KKN-PPM UGM Tapak Koto.",
    price: Number(input.price) || 50000,
    unit: input.unit || "pcs",
    stock: Number(input.stock) || 20,
    specs: input.specs?.length
      ? input.specs
      : ["Produk Asli UMKM IV Koto", "Kualitas Terkurasi", "Siap Kirim Nasional"],
    description: input.description,
    imageUrl: input.imageUrl || "/images/koto-gadang-silver.jpg",
    gallery: [input.imageUrl || "/images/koto-gadang-silver.jpg"],
    isFeatured: false,
    isVerified: input.isVerified ?? false,
    salesCount: 0,
  };

  return withDbFallback(
    async () => {
      const created = await prisma.umkmProduct.create({
        data: {
          slug: item.slug,
          name: item.name,
          category: item.category,
          nagariId: item.nagariId,
          nagariName: item.nagariName,
          artisanName: item.artisanName,
          artisanRole: item.artisanRole,
          artisanPhone: item.artisanPhone,
          artisanStory: item.artisanStory,
          resilienceStory: item.resilienceStory,
          price: item.price,
          unit: item.unit,
          stock: item.stock,
          specs: item.specs,
          description: item.description,
          imageUrl: item.imageUrl,
          gallery: item.gallery,
          isVerified: item.isVerified,
        },
      });
      return {
        ...created,
        category: created.category as UmkmProductSeed["category"],
      };
    },
    () => {
      getMemoryStore().umkmProducts.unshift(item);
      return item;
    }
  );
}

export async function updateUmkmProduct(
  id: string,
  patch: Partial<UmkmProductSeed>
): Promise<UmkmProductSeed | null> {
  return withDbFallback(
    async () => {
      const updated = await prisma.umkmProduct.update({
        where: { id },
        data: patch,
      });
      return {
        ...updated,
        category: updated.category as UmkmProductSeed["category"],
      };
    },
    () => {
      const store = getMemoryStore();
      const idx = store.umkmProducts.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      store.umkmProducts[idx] = { ...store.umkmProducts[idx], ...patch };
      return store.umkmProducts[idx];
    }
  );
}

export async function deleteUmkmProduct(id: string): Promise<boolean> {
  return withDbFallback(
    async () => {
      await prisma.umkmProduct.delete({ where: { id } });
      return true;
    },
    () => {
      const store = getMemoryStore();
      const before = store.umkmProducts.length;
      store.umkmProducts = store.umkmProducts.filter((p) => p.id !== id);
      return store.umkmProducts.length < before;
    }
  );
}

// ==========================================
// BOOKING TICKETS (E-RETRIBUSI & POKDARWIS)
// ==========================================
export async function getAllBookings(): Promise<BookingTicketSeed[]> {
  return withDbFallback(
    async () => {
      const rows = await prisma.bookingTicket.findMany({
        orderBy: { createdAt: "desc" },
      });
      if (rows.length === 0) return getMemoryStore().bookingTickets;
      return rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      }));
    },
    () => getMemoryStore().bookingTickets
  );
}

export async function createBookingTicket(input: {
  destinationId: string;
  destinationName: string;
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  visitDate: string;
  quantity: number;
  includeGuide: boolean;
  includeWorkshop: boolean;
  totalPrice: number;
  notes?: string;
}): Promise<BookingTicketSeed> {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ticketCode = `TPK-2027-${rand}`;
  const ticket: BookingTicketSeed = {
    id: `tkt-${Date.now().toString(36)}`,
    ticketCode,
    destinationId: input.destinationId,
    destinationName: input.destinationName,
    visitorName: input.visitorName,
    visitorEmail: input.visitorEmail,
    visitorPhone: input.visitorPhone,
    visitDate: input.visitDate,
    quantity: Number(input.quantity) || 1,
    includeGuide: Boolean(input.includeGuide),
    includeWorkshop: Boolean(input.includeWorkshop),
    totalPrice: Number(input.totalPrice) || 0,
    paymentStatus: "LUNAS",
    notes: input.notes || null,
    createdAt: new Date().toISOString(),
  };

  return withDbFallback(
    async () => {
      const created = await prisma.bookingTicket.create({
        data: {
          ticketCode: ticket.ticketCode,
          destinationId: ticket.destinationId,
          destinationName: ticket.destinationName,
          visitorName: ticket.visitorName,
          visitorEmail: ticket.visitorEmail,
          visitorPhone: ticket.visitorPhone,
          visitDate: ticket.visitDate,
          quantity: ticket.quantity,
          includeGuide: ticket.includeGuide,
          includeWorkshop: ticket.includeWorkshop,
          totalPrice: ticket.totalPrice,
          paymentStatus: ticket.paymentStatus,
          notes: ticket.notes,
        },
      });
      return { ...created, createdAt: created.createdAt.toISOString() };
    },
    () => {
      getMemoryStore().bookingTickets.unshift(ticket);
      return ticket;
    }
  );
}

// ==========================================
// DISASTER STATUS
// ==========================================
export async function getAllDisasterStatuses(): Promise<DisasterStatusSeed[]> {
  return withDbFallback(
    async () => {
      const rows = await prisma.disasterStatus.findMany({
        orderBy: { nagariName: "asc" },
      });
      if (rows.length === 0) return getMemoryStore().disasterStatuses;
      return rows.map((r) => ({
        ...r,
        alertLevel: r.alertLevel as DisasterStatusSeed["alertLevel"],
        roadStatus: r.roadStatus as DisasterStatusSeed["roadStatus"],
        updatedAt: r.updatedAt.toISOString(),
      }));
    },
    () => getMemoryStore().disasterStatuses
  );
}

export async function updateDisasterStatus(
  id: string,
  patch: Partial<DisasterStatusSeed>
): Promise<DisasterStatusSeed | null> {
  return withDbFallback(
    async () => {
      const { updatedAt: _u, ...rest } = patch;
      const updated = await prisma.disasterStatus.update({
        where: { id },
        data: rest,
      });
      return {
        ...updated,
        alertLevel: updated.alertLevel as DisasterStatusSeed["alertLevel"],
        roadStatus: updated.roadStatus as DisasterStatusSeed["roadStatus"],
        updatedAt: updated.updatedAt.toISOString(),
      };
    },
    () => {
      const store = getMemoryStore();
      const idx = store.disasterStatuses.findIndex((d) => d.id === id);
      if (idx === -1) return null;
      store.disasterStatuses[idx] = {
        ...store.disasterStatuses[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      return store.disasterStatuses[idx];
    }
  );
}

// ==========================================
// CITIZEN REPORTS
// ==========================================
export async function getAllCitizenReports(): Promise<CitizenReportSeed[]> {
  return withDbFallback(
    async () => {
      const rows = await prisma.citizenReport.findMany({
        orderBy: { createdAt: "desc" },
      });
      if (rows.length === 0) return getMemoryStore().citizenReports;
      return rows.map((r) => ({
        ...r,
        severity: r.severity as CitizenReportSeed["severity"],
        status: r.status as CitizenReportSeed["status"],
        createdAt: r.createdAt.toISOString(),
      }));
    },
    () => getMemoryStore().citizenReports
  );
}

export async function createCitizenReport(input: {
  reporterName: string;
  reporterPhone: string;
  nagariId?: string | null;
  nagariName: string;
  category: string;
  severity: CitizenReportSeed["severity"];
  locationDetail: string;
  description: string;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<CitizenReportSeed> {
  const rep: CitizenReportSeed = {
    id: `rep-${Date.now().toString(36)}`,
    reporterName: input.reporterName,
    reporterPhone: input.reporterPhone,
    nagariId: input.nagariId ?? null,
    nagariName: input.nagariName,
    category: input.category,
    severity: input.severity || "Sedang",
    locationDetail: input.locationDetail,
    description: input.description,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
    status: "DILAPORKAN",
    adminNote: null,
    createdAt: new Date().toISOString(),
  };

  return withDbFallback(
    async () => {
      const created = await prisma.citizenReport.create({
        data: {
          reporterName: rep.reporterName,
          reporterPhone: rep.reporterPhone,
          nagariId: rep.nagariId,
          nagariName: rep.nagariName,
          category: rep.category,
          severity: rep.severity,
          locationDetail: rep.locationDetail,
          description: rep.description,
          latitude: rep.latitude,
          longitude: rep.longitude,
          status: rep.status,
        },
      });
      return {
        ...created,
        severity: created.severity as CitizenReportSeed["severity"],
        status: created.status as CitizenReportSeed["status"],
        createdAt: created.createdAt.toISOString(),
      };
    },
    () => {
      getMemoryStore().citizenReports.unshift(rep);
      return rep;
    }
  );
}

export async function updateCitizenReport(
  id: string,
  patch: { status?: CitizenReportSeed["status"]; adminNote?: string | null }
): Promise<CitizenReportSeed | null> {
  return withDbFallback(
    async () => {
      const updated = await prisma.citizenReport.update({
        where: { id },
        data: patch,
      });
      return {
        ...updated,
        severity: updated.severity as CitizenReportSeed["severity"],
        status: updated.status as CitizenReportSeed["status"],
        createdAt: updated.createdAt.toISOString(),
      };
    },
    () => {
      const store = getMemoryStore();
      const idx = store.citizenReports.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      store.citizenReports[idx] = { ...store.citizenReports[idx], ...patch };
      return store.citizenReports[idx];
    }
  );
}
