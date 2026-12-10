import React from "react";
import { notFound } from "next/navigation";
import { getDestinationBySlug } from "@/lib/data-store";
import { WisataDetailClient } from "@/components/WisataDetailClient";

export const dynamic = "force-dynamic";

export default async function WisataDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();

  return <WisataDetailClient destination={destination} />;
}
