import React from "react";
import { getAllDestinations, getAllNagaris } from "@/lib/data-store";
import { WisataCatalogClient } from "@/components/WisataCatalogClient";

export const dynamic = "force-dynamic";

export default async function WisataPage({
  searchParams,
}: {
  searchParams: Promise<{ nagari?: string }>;
}) {
  const [{ nagari }, destinations, nagaris] = await Promise.all([
    searchParams,
    getAllDestinations(),
    getAllNagaris(),
  ]);

  return (
    <WisataCatalogClient
      destinations={destinations}
      nagaris={nagaris}
      initialNagariSlug={nagari || "all"}
    />
  );
}
