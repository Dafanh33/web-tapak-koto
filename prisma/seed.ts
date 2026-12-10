import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  NAGARI_SEED,
  DESTINATION_SEED,
  UMKM_SEED,
  DISASTER_STATUS_SEED,
  CITIZEN_REPORTS_SEED,
  BOOKING_TICKETS_SEED,
} from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Enterprise Smart Nagari Ecosystem — Tapak Koto IV Koto...");

  // 1. Seed 7 Nagari
  for (const nagari of NAGARI_SEED) {
    await prisma.nagari.upsert({
      where: { slug: nagari.slug },
      update: {
        name: nagari.name,
        tagline: nagari.tagline,
        description: nagari.description,
        population: nagari.population,
        elevation: nagari.elevation,
        areaKm2: nagari.areaKm2,
        commodities: nagari.commodities,
        umkmCount: nagari.umkmCount,
        disasterRisk: nagari.disasterRisk,
        roadStatus: nagari.roadStatus,
        latitude: nagari.latitude,
        longitude: nagari.longitude,
        evacuationPoint: nagari.evacuationPoint,
        waliNagari: nagari.waliNagari,
        contactPhone: nagari.contactPhone,
        imageUrl: nagari.imageUrl,
      },
      create: {
        id: nagari.id,
        slug: nagari.slug,
        name: nagari.name,
        tagline: nagari.tagline,
        description: nagari.description,
        population: nagari.population,
        elevation: nagari.elevation,
        areaKm2: nagari.areaKm2,
        commodities: nagari.commodities,
        umkmCount: nagari.umkmCount,
        disasterRisk: nagari.disasterRisk,
        roadStatus: nagari.roadStatus,
        latitude: nagari.latitude,
        longitude: nagari.longitude,
        evacuationPoint: nagari.evacuationPoint,
        waliNagari: nagari.waliNagari,
        contactPhone: nagari.contactPhone,
        imageUrl: nagari.imageUrl,
      },
    });
  }
  console.log(`Seeded ${NAGARI_SEED.length} Nagari in Kecamatan IV Koto.`);

  // 2. Seed 8 Destinations
  for (const dest of DESTINATION_SEED) {
    await prisma.destination.upsert({
      where: { slug: dest.slug },
      update: {
        name: dest.name,
        category: dest.category,
        nagariId: dest.nagariId,
        nagariName: dest.nagariName,
        shortDesc: dest.shortDesc,
        description: dest.description,
        history: dest.history,
        ticketPrice: dest.ticketPrice,
        guidePrice: dest.guidePrice,
        workshopPrice: dest.workshopPrice,
        workshopName: dest.workshopName,
        openHours: dest.openHours,
        facilities: dest.facilities,
        roadAccessStatus: dest.roadAccessStatus,
        roadNote: dest.roadNote,
        rating: dest.rating,
        reviewCount: dest.reviewCount,
        visitorCount: dest.visitorCount,
        latitude: dest.latitude,
        longitude: dest.longitude,
        imageUrl: dest.imageUrl,
        gallery: dest.gallery,
        isFeatured: dest.isFeatured,
        reviewsJson: JSON.stringify(dest.reviews),
      },
      create: {
        id: dest.id,
        slug: dest.slug,
        name: dest.name,
        category: dest.category,
        nagariId: dest.nagariId,
        nagariName: dest.nagariName,
        shortDesc: dest.shortDesc,
        description: dest.description,
        history: dest.history,
        ticketPrice: dest.ticketPrice,
        guidePrice: dest.guidePrice,
        workshopPrice: dest.workshopPrice,
        workshopName: dest.workshopName,
        openHours: dest.openHours,
        facilities: dest.facilities,
        roadAccessStatus: dest.roadAccessStatus,
        roadNote: dest.roadNote,
        rating: dest.rating,
        reviewCount: dest.reviewCount,
        visitorCount: dest.visitorCount,
        latitude: dest.latitude,
        longitude: dest.longitude,
        imageUrl: dest.imageUrl,
        gallery: dest.gallery,
        isFeatured: dest.isFeatured,
        reviewsJson: JSON.stringify(dest.reviews),
      },
    });
  }
  console.log(`Seeded ${DESTINATION_SEED.length} authentic destinations.`);

  // 3. Seed 10 UMKM Products
  for (const item of UMKM_SEED) {
    await prisma.umkmProduct.upsert({
      where: { slug: item.slug },
      update: {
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
        isFeatured: item.isFeatured,
        isVerified: item.isVerified,
        salesCount: item.salesCount,
      },
      create: {
        id: item.id,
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
        isFeatured: item.isFeatured,
        isVerified: item.isVerified,
        salesCount: item.salesCount,
      },
    });
  }
  console.log(`Seeded ${UMKM_SEED.length} UMKM products.`);

  // 4. Seed Disaster Status per Nagari
  for (const dis of DISASTER_STATUS_SEED) {
    await prisma.disasterStatus.upsert({
      where: { id: dis.id },
      update: {
        nagariId: dis.nagariId,
        nagariName: dis.nagariName,
        corridorName: dis.corridorName,
        alertLevel: dis.alertLevel,
        rainfallMm: dis.rainfallMm,
        riverDischarge: dis.riverDischarge,
        volcanoStatus: dis.volcanoStatus,
        roadStatus: dis.roadStatus,
        roadNote: dis.roadNote,
        evacuationPoint: dis.evacuationPoint,
        evacuationCapacity: dis.evacuationCapacity,
        evacuationLat: dis.evacuationLat,
        evacuationLng: dis.evacuationLng,
      },
      create: {
        id: dis.id,
        nagariId: dis.nagariId,
        nagariName: dis.nagariName,
        corridorName: dis.corridorName,
        alertLevel: dis.alertLevel,
        rainfallMm: dis.rainfallMm,
        riverDischarge: dis.riverDischarge,
        volcanoStatus: dis.volcanoStatus,
        roadStatus: dis.roadStatus,
        roadNote: dis.roadNote,
        evacuationPoint: dis.evacuationPoint,
        evacuationCapacity: dis.evacuationCapacity,
        evacuationLat: dis.evacuationLat,
        evacuationLng: dis.evacuationLng,
      },
    });
  }
  console.log(`Seeded ${DISASTER_STATUS_SEED.length} disaster statuses.`);

  // 5. Seed Citizen Reports
  for (const rep of CITIZEN_REPORTS_SEED) {
    await prisma.citizenReport.upsert({
      where: { id: rep.id },
      update: {
        status: rep.status,
        adminNote: rep.adminNote,
      },
      create: {
        id: rep.id,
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
        adminNote: rep.adminNote,
      },
    });
  }
  console.log(`Seeded ${CITIZEN_REPORTS_SEED.length} citizen reports.`);

  // 6. Seed Sample Booking Tickets
  for (const tkt of BOOKING_TICKETS_SEED) {
    await prisma.bookingTicket.upsert({
      where: { ticketCode: tkt.ticketCode },
      update: {},
      create: {
        id: tkt.id,
        ticketCode: tkt.ticketCode,
        destinationId: tkt.destinationId,
        destinationName: tkt.destinationName,
        visitorName: tkt.visitorName,
        visitorEmail: tkt.visitorEmail,
        visitorPhone: tkt.visitorPhone,
        visitDate: tkt.visitDate,
        quantity: tkt.quantity,
        includeGuide: tkt.includeGuide,
        includeWorkshop: tkt.includeWorkshop,
        totalPrice: tkt.totalPrice,
        paymentStatus: tkt.paymentStatus,
        notes: tkt.notes,
      },
    });
  }

  // 7. Seed Admin Users
  const adminPasswordHash = await bcrypt.hash("tapakkoto2027", 10);
  await prisma.adminUser.upsert({
    where: { email: "admin@tapakkoto.id" },
    update: {},
    create: {
      email: "admin@tapakkoto.id",
      name: "Koordinator KKN-PPM UGM Tapak Koto",
      role: "SUPER_ADMIN",
      nagariScope: "Kecamatan IV Koto",
      passwordHash: adminPasswordHash,
    },
  });
  await prisma.adminUser.upsert({
    where: { email: "nagari@ivkoto.agamkab.go.id" },
    update: {},
    create: {
      email: "nagari@ivkoto.agamkab.go.id",
      name: "Admin Wali Nagari IV Koto",
      role: "ADMIN_NAGARI",
      nagariScope: "7 Nagari IV Koto",
      passwordHash: adminPasswordHash,
    },
  });

  console.log("Seeding complete! Admin credentials: admin@tapakkoto.id / tapakkoto2027");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
