import { Suspense } from "react";
import type { Metadata } from "next";

import { OptimizerWorkspace } from "@/components/optimizer/optimizer-workspace";
import { PageShell } from "@/components/layout/page-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";

export const metadata: Metadata = {
  title: "Strateji Optimizer",
  description:
    "Hedef Health Factor ve risk bütçesine göre en düşük maliyetli koruma stratejisini karşılaştırın.",
};

export default function OptimizerPage() {
  return (
    <PageShell
      title="Strateji Optimizer"
      description="Hedef HF ve bütçenize göre en uygun koruma planı"
    >
      <Suspense fallback={<PageSkeleton />}>
        <OptimizerWorkspace />
      </Suspense>
    </PageShell>
  );
}
