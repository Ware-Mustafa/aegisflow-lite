import { Suspense } from "react";
import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SimulatorWorkspace } from "@/components/simulator/simulator-workspace";

export const metadata: Metadata = {
  title: "Risk Simülatörü",
  description:
    "ETH fiyat düşüşlerinin teminat değeri, Health Factor ve likidasyon riskine etkisini anlık simüle edin.",
};

export default function SimulatorPage() {
  return (
    <PageShell
      title="Risk Simülatörü"
      description="Fiyat şoklarının portföyünüze etkisini anlık görün"
    >
      <Suspense fallback={<PageSkeleton />}>
        <SimulatorWorkspace />
      </Suspense>
    </PageShell>
  );
}
