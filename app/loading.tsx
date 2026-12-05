import { PageShell } from "@/components/layout/page-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";

export default function Loading() {
  return (
    <PageShell title="Yükleniyor" description="Sayfa hazırlanıyor">
      <PageSkeleton />
    </PageShell>
  );
}
