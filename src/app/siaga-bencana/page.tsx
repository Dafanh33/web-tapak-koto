import React from "react";
import {
  getAllDisasterStatuses,
  getAllCitizenReports,
  getAllNagaris,
} from "@/lib/data-store";
import { SiagaBencanaClient } from "@/components/SiagaBencanaClient";

export const dynamic = "force-dynamic";

export default async function SiagaBencanaPage() {
  const [statuses, reports, nagaris] = await Promise.all([
    getAllDisasterStatuses(),
    getAllCitizenReports(),
    getAllNagaris(),
  ]);

  return (
    <SiagaBencanaClient
      initialStatuses={statuses}
      initialReports={reports}
      nagaris={nagaris}
    />
  );
}
