import React from "react";
import { getAllDestinations } from "@/lib/data-store";
import { WisataCatalogClient } from "@/components/WisataCatalogClient";

export const dynamic = "force-dynamic";

export default async function WisataPage() {
  const destinations = await getAllDestinations();
  return <WisataCatalogClient destinations={destinations} />;
}
