import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Coins,
  HeartPulse,
  Landmark,
  Lightbulb,
  ShieldAlert,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

import { HealthFactorCard } from "@/components/dashboard/health-factor-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PositionDetailsCard } from "@/components/dashboard/position-details-card";
import { ProtocolParamsCard } from "@/components/dashboard/protocol-params-card";
import { RiskBadge } from "@/components/dashboard/risk-badge";
import { RiskBandsCard } from "@/components/dashboard/risk-bands-card";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { getRiskBand } from "@/lib/engine/risk-level";
import { formatAmount, formatHf, formatPercent, formatUsd } from "@/lib/format";
import { demoPortfolio, getPortfolioMetrics } from "@/lib/portfolio";

export default function DashboardPage() {
  const metrics = getPortfolioMetrics(demoPortfolio);
  const band = getRiskBand(metrics.healthFactor);

  return (
    <PageShell
      title="Dashboard"
      description="Portföyünüzün risk görünümü"
    >
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          Demo portföy yüklü ·{" "}
          {formatAmount(demoPortfolio.collateral.amount)} ETH teminat /{" "}
          {formatUsd(metrics.debtUsd)} borç
        </div>
        <p className="text-xs text-muted-foreground">
          Son güncelleme: az önce
        </p>
      </div>

      <h2 className="sr-only">Portföy özeti</h2>
      <section
        aria-label="Temel metrikler"
        className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      >
        <KpiCard
          label="Toplam Teminat"
          value={formatUsd(metrics.collateralUsd)}
          hint={`${formatAmount(demoPortfolio.collateral.amount)} ${demoPortfolio.collateral.symbol} · ${formatUsd(demoPortfolio.collateral.priceUsd)}`}
          icon={Coins}
        />
        <KpiCard
          label="Toplam Borç"
          value={formatUsd(metrics.debtUsd)}
          hint={`${demoPortfolio.debt.symbol} · LTV ${formatPercent(metrics.ltv)}`}
          icon={Landmark}
        />
        <KpiCard
          label="Health Factor"
          value={formatHf(metrics.healthFactor)}
          hint="Likidasyon eşiği 1.00"
          icon={HeartPulse}
          tone="orange"
          badge={<RiskBadge level={metrics.riskLevel} />}
        />
        <KpiCard
          label="Risk Seviyesi"
          value={band.label}
          hint={`HF ${band.rangeLabel} bandı`}
          icon={ShieldAlert}
          tone="red"
        />
      </section>

      <section
        aria-label="Hızlı aksiyonlar"
        className="mt-6 grid gap-4 sm:grid-cols-3"
      >
        <QuickAction
          href="/simulator"
          icon={Activity}
          title="Fiyat şoku simüle et"
          description="ETH düşüşünün Health Factor'e etkisini anlık görün."
        />
        <QuickAction
          href="/optimizer"
          icon={SlidersHorizontal}
          title="Koruma stratejisi oluştur"
          description="Hedef HF ve bütçenize göre en düşük maliyetli planı bulun."
        />
        <QuickAction
          href="/insights"
          icon={Lightbulb}
          title="Karar gerekçesini incele"
          description="Önerilen stratejinin neden seçildiğini adım adım okuyun."
        />
      </section>

      <section
        aria-label="Portföy sağlığı"
        className="mt-6 grid gap-6 xl:grid-cols-3"
      >
        <HealthFactorCard
          portfolio={demoPortfolio}
          metrics={metrics}
          className="xl:col-span-2"
        />
        <PositionDetailsCard
          portfolio={demoPortfolio}
          metrics={metrics}
        />
      </section>

      <section
        aria-label="Risk detayları"
        className="mt-6 grid gap-6 xl:grid-cols-3"
      >
        <RiskBandsCard
          currentLevel={metrics.riskLevel}
          className="xl:col-span-2"
        />
        <ProtocolParamsCard portfolio={demoPortfolio} />
      </section>
    </PageShell>
  );
}

function QuickAction({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="h-full transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-blue-400/30 group-hover:shadow-[0_20px_45px_-20px_rgba(59,130,246,0.5)] group-hover:ring-blue-400/20">
        <CardContent className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-400 transition-colors group-hover:border-blue-400/30 group-hover:bg-blue-500/15 group-hover:text-blue-300">
            <Icon className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium">{title}</p>
              <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-blue-300" />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
