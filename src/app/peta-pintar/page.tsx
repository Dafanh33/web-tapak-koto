import React from "react";
import {
  getAllDestinations,
  getAllNagaris,
  getAllUmkmProducts,
  getAllDisasterStatuses,
} from "@/lib/data-store";
import { PetaPintarClient } from "@/components/PetaPintarClient";

export const dynamic = "force-dynamic";

export default async function PetaPintarPage() {
  const [destinations, nagaris, umkmProducts, disasterStatuses] = await Promise.all([
    getAllDestinations(),
    getAllNagaris(),
    getAllUmkmProducts(false),
    getAllDisasterStatuses(),
  ]);

  return (
    <PetaPintarClient
      destinations={destinations}
      nagaris={nagaris}
      umkmProducts={umkmProducts}
      disasterStatuses={disasterStatuses}
    />
  );
}
