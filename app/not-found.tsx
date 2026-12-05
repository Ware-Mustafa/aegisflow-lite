import Link from "next/link";
import { Compass, LayoutDashboard } from "lucide-react";

import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NotFound() {
  return (
    <PageShell
      title="Sayfa bulunamadı"
      description="Aradığınız sayfa mevcut değil"
    >
      <div className="mx-auto max-w-xl pt-6 sm:pt-12">
        <Card>
          <CardHeader className="border-b border-white/[0.06] text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
              <Compass className="size-6" />
            </span>
            <CardTitle className="text-xl">Sayfa bulunamadı</CardTitle>
            <CardDescription>
              İstediğiniz adres taşınmış veya hiç var olmamış olabilir.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full gap-2">
              <Link href="/">
                <LayoutDashboard className="size-4" />
                Dashboarda Dön
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/wallet">Cüzdan ve Ağ Durumu</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
