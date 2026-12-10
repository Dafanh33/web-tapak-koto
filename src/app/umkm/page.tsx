import React from "react";
import { getAllUmkmProducts, getAllNagaris } from "@/lib/data-store";
import { UmkmCatalogClient } from "@/components/UmkmCatalogClient";

export const dynamic = "force-dynamic";

export default async function UmkmPage() {
  const [products, nagaris] = await Promise.all([
    getAllUmkmProducts(false),
    getAllNagaris(),
  ]);

  return <UmkmCatalogClient products={products} nagaris={nagaris} />;
}
