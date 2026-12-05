import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatAmount, formatPercent, formatUsd } from "@/lib/format";
import type { Portfolio, PortfolioMetrics } from "@/lib/portfolio";

type PositionDetailsCardProps = {
  portfolio: Portfolio;
  metrics: PortfolioMetrics;
  className?: string;
};

export function PositionDetailsCard({
  portfolio,
  metrics,
  className,
}: PositionDetailsCardProps) {
  const ltvPercent = Math.min(metrics.ltv * 100, 100);

  return (
    <Card className={className}>
      <CardHeader className="border-b border-white/[0.06]">
        <CardTitle className="text-base">Pozisyon Detayları</CardTitle>
        <CardDescription>Demo portföyün bileşenleri</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <dl className="space-y-3">
          <Row
            label="Teminat"
            value={`${formatAmount(portfolio.collateral.amount)} ${portfolio.collateral.symbol}`}
          />
          <Row label="Teminat Değeri" value={formatUsd(metrics.collateralUsd)} />
          <Row
            label="Borç"
            value={`${formatUsd(metrics.debtUsd)} ${portfolio.debt.symbol}`}
          />
        </dl>

        <Separator className="bg-white/[0.06]" />

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Loan-to-Value (LTV)</span>
            <span className="font-medium tabular-nums">
              {formatPercent(metrics.ltv)}
            </span>
          </div>
          <div className="relative h-1.5 overflow-visible rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
              style={{ width: `${ltvPercent}%` }}
            />
            <div
              className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 rounded-full bg-risk-critical"
              style={{ left: `${portfolio.liquidationThreshold * 100}%` }}
              title={`Likidasyon eşiği: ${formatPercent(portfolio.liquidationThreshold)}`}
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            {metrics.debtUsd === 0 ? (
              "Borç bulunmuyor; likidasyon riski yok."
            ) : (
              <>
                Likidasyon eşiğine{" "}
                <span className="font-medium text-foreground">
                  {formatPercent(metrics.thresholdBuffer)}
                </span>{" "}
                kaldı
              </>
            )}
          </p>
        </div>

        <Separator className="bg-white/[0.06]" />

        <dl className="space-y-3">
          <Row
            label="Likidasyon Fiyatı"
            value={formatUsd(metrics.liquidationPrice)}
          />
          <Row
            label="Fiyat Tamponu"
            value={formatPercent(metrics.priceBuffer)}
          />
          <Row
            label="Ağ"
            value={
              <span className="inline-flex items-center gap-1.5">
                {portfolio.network.name}
                <Badge
                  variant="outline"
                  className="h-4 border-emerald-400/20 bg-emerald-400/5 px-1.5 text-[9px] text-emerald-300"
                >
                  Demo
                </Badge>
              </span>
            }
          />
        </dl>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{value}</dd>
    </div>
  );
}
