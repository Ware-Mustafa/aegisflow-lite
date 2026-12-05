import { Suspense } from "react";
import type { Metadata } from "next";

import { InsightsWorkspace } from "@/components/insights/insights-workspace";
import { PageShell } from "@/components/layout/page-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";

export const metadata: Metadata = {
  title: "İçgörüler",
  description:
    "Optimizer kararlarının gerekçesini, alternatiflerin neden elendiğini ve bütçe sınırlarını inceleyin.",
};

export default function InsightsPage() {
  return (
    <PageShell
      title="İçgörüler"
      description="Önerilen stratejinin gerekçesi ve alternatif analizi"
    >
      <Suspense fallback={<PageSkeleton />}>
        <InsightsWorkspace />
      </Suspense>
    </PageShell>
  );
}
