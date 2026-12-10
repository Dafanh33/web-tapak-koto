import React from "react";
import {
  getAllNagaris,
  getAllDestinations,
  getAllUmkmProducts,
  getAllDisasterStatuses,
} from "@/lib/data-store";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [nagaris, destinations, umkmProducts, disasterStatuses] = await Promise.all([
    getAllNagaris(),
    getAllDestinations(),
    getAllUmkmProducts(false),
    getAllDisasterStatuses(),
  ]);

  return (
    <HomeClient
      nagaris={nagaris}
      destinations={destinations}
      umkmProducts={umkmProducts}
      disasterStatuses={disasterStatuses}
    />
  );
}
