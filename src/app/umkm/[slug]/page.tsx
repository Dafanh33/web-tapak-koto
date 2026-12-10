import React from "react";
import { notFound } from "next/navigation";
import { getUmkmBySlug } from "@/lib/data-store";
import { UmkmDetailClient } from "@/components/UmkmDetailClient";

export const dynamic = "force-dynamic";

export default async function UmkmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getUmkmBySlug(slug);
  if (!product) notFound();

  return <UmkmDetailClient product={product} />;
}
