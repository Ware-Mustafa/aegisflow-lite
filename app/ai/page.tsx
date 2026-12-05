import { Suspense } from "react";
import type { Metadata } from "next";

import { AiWorkspace } from "@/components/ai/ai-workspace";
import { PageShell } from "@/components/layout/page-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";

export const metadata: Metadata = {
  title: "AI Risk Analizi",
  description:
    "Gemini destekli risk yorumu: fiyat şoku senaryosu ve strateji karşılaştırması için yapay zekâ analizi.",
};

export default function AiPage() {
  return (
    <PageShell
      title="AI Risk Analizi"
      description="Risk motoru verilerinin yapay zekâ ile yorumu ve strateji karşılaştırması"
    >
      <Suspense fallback={<PageSkeleton />}>
        <AiWorkspace />
      </Suspense>
    </PageShell>
  );
}
