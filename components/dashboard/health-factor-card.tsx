import { ShieldCheck, TriangleAlert } from "lucide-react";

import { HealthFactorGauge } from "@/components/dashboard/health-factor-gauge";
import { RiskBadge } from "@/components/dashboard/risk-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RISK_BANDS, RISK_STYLES } from "@/lib/constants";
import { formatHf, formatPercent, formatUsd } from "@/lib/format";
import type { Portfolio, PortfolioMetrics } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

type HealthFactorCardProps = {
  portfolio: Portfolio;
  metrics: PortfolioMetrics;
  className?: string;
};

export function HealthFactorCard({
  portfolio,
  metrics,
  className,
}: HealthFactorCardProps) {
  const riskStyles = RISK_STYLES[metrics.riskLevel];
  const band = RISK_BANDS.find((item) => item.level === metrics.riskLevel);

  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <CardHeader className="border-b border-white/[0.06]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">Health Factor</CardTitle>
            <CardDescription>
              Pozisyonunuzun likidasyona karşı güvenlik tamponu
            </CardDescription>
          </div>
          <RiskBadge level={metrics.riskLevel} />
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className={cn(
                "text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl",
                riskStyles.text,
              )}
            >
              {formatHf(metrics.healthFactor)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {metrics.healthFactor === null
                ? "Borç yok · Likidasyon riski bulunmuyor"
                : `${band?.label} bandı · ${band?.rangeLabel} · Likidasyon < 1.00`}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-right">
            <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Likidasyon Fiyatı
            </p>
            <p className="mt-1 text-base font-semibold tabular-nums">
              {formatUsd(metrics.liquidationPrice)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {metrics.liquidationPrice === null
                ? metrics.debtUsd === 0
                  ? "Borç yok"
                  : "Teminat yok"
                : `Güncel ETH ${formatUsd(portfolio.collateral.priceUsd)}`}
            </p>
          </div>
        </div>

        <HealthFactorGauge value={metrics.healthFactor} />

        <div className="grid grid-cols-3 divide-x divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02]">
          <div className="px-2.5 py-3 sm:px-4">
            <p className="text-[9px] font-medium tracking-[0.1em] text-muted-foreground uppercase sm:text-[10px] sm:tracking-[0.14em]">
              Mevcut LTV
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums">
              {formatPercent(metrics.ltv)}
            </p>
          </div>
          <div className="px-2.5 py-3 sm:px-4">
            <p className="text-[9px] font-medium tracking-[0.1em] text-muted-foreground uppercase sm:text-[10px] sm:tracking-[0.14em]">
              Likidasyon Eşiği
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums">
              {formatPercent(portfolio.liquidationThreshold)}
            </p>
          </div>
          <div className="px-2.5 py-3 sm:px-4">
            <p className="text-[9px] font-medium tracking-[0.1em] text-muted-foreground uppercase sm:text-[10px] sm:tracking-[0.14em]">
              Fiyat Tamponu
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums">
              {formatPercent(metrics.priceBuffer)}
            </p>
          </div>
        </div>

        {metrics.debtUsd === 0 ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-risk-safe/20 bg-risk-safe/[0.06] p-3.5">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-risk-safe" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Borç bulunmuyor; likidasyon riski yok. Health Factor tanımsızdır
              ve{" "}
              <span className="font-medium text-risk-safe">güvenli</span> kabul
              edilir.
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 rounded-xl border border-risk-high/20 bg-risk-high/[0.06] p-3.5">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-risk-high" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              {metrics.liquidationPrice === null ? (
                <>
                  Teminat bulunmuyor; pozisyon zaten likidasyon eşiğinin
                  altında.
                </>
              ) : (
                <>
                  ETH fiyatı{" "}
                  <span className="font-semibold text-foreground">
                    {formatPercent(metrics.priceBuffer)}
                  </span>{" "}
                  düşüp ≈ {formatUsd(metrics.liquidationPrice)} seviyesine
                  inerse pozisyonunuz likidasyon riskine girer.
                </>
              )}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
