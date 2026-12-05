"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  ArrowDownRight,
  Coins,
  Gauge,
  Landmark,
  RotateCcw,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import type { ReactNode } from "react";

import { HealthFactorChart } from "@/components/simulator/health-factor-chart";
import { RiskRatioChart } from "@/components/simulator/risk-ratio-chart";
import { RiskBadge } from "@/components/dashboard/risk-badge";
import { ShareLinkButton } from "@/components/shared/share-link-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RISK_SEVERITY_META } from "@/lib/constants";
import { calculatePriceChangeImpact } from "@/lib/engine/price-change";
import {
  getRiskBand,
  getRiskSeverity,
} from "@/lib/engine/risk-level";
import { formatHf, formatPercent, formatUsd } from "@/lib/format";
import { demoPortfolio, getPortfolioMetrics } from "@/lib/portfolio";
import {
  buildSimulatorShareUrl,
  parseDropPercent,
  SIMULATOR_DEFAULT_DROP_PERCENT,
  simulatorSearchParams,
} from "@/lib/scenarios/url-state";
import { cn } from "@/lib/utils";

const PRESETS = [5, 10, 20, 30] as const;
const MAX_DROP_PERCENT = 60;

const TONE_STYLES = {
  blue: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  green: "border-risk-safe/20 bg-risk-safe/10 text-risk-safe",
  orange: "border-risk-high/20 bg-risk-high/10 text-risk-high",
  red: "border-risk-critical/20 bg-risk-critical/10 text-risk-critical",
} as const;

export function SimulatorWorkspace() {
  const searchParams = useSearchParams();

  // Initial state comes from the URL so scenarios are shareable / reload-safe.
  // The page wraps this component in a Suspense boundary (required by
  // Next.js for `useSearchParams` in static pages).
  const [dropPercent, setDropPercent] = useState(() =>
    parseDropPercent(searchParams.get("drop")),
  );

  // Keep the URL in sync (debounced) without a navigation or re-render loop.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const query = simulatorSearchParams(dropPercent, {
        dropPercent: SIMULATOR_DEFAULT_DROP_PERCENT,
      }).toString();
      const url = query
        ? `${window.location.pathname}?${query}`
        : window.location.pathname;
      window.history.replaceState(null, "", url);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [dropPercent]);

  const currentMetrics = useMemo(
    () => getPortfolioMetrics(demoPortfolio),
    [],
  );

  const scenario = useMemo(() => {
    const impact = calculatePriceChangeImpact({
      collateralAmount: demoPortfolio.collateral.amount,
      currentPriceUsd: demoPortfolio.collateral.priceUsd,
      priceChangeRatio: -dropPercent / 100,
    });

    const scenarioPortfolio = {
      ...demoPortfolio,
      collateral: {
        ...demoPortfolio.collateral,
        priceUsd: impact.newPriceUsd,
      },
    };

    return {
      impact,
      portfolio: scenarioPortfolio,
      metrics: getPortfolioMetrics(scenarioPortfolio),
    };
  }, [dropPercent]);

  const currentBand = getRiskBand(currentMetrics.healthFactor);
  const scenarioBand = getRiskBand(scenario.metrics.healthFactor);
  const scenarioSeverity = getRiskSeverity(scenario.metrics.healthFactor);
  const severityMeta = RISK_SEVERITY_META[scenarioSeverity];

  const collateralDelta =
    scenario.metrics.collateralUsd - currentMetrics.collateralUsd;
  const healthFactorDelta =
    currentMetrics.healthFactor !== null &&
    scenario.metrics.healthFactor !== null
      ? scenario.metrics.healthFactor - currentMetrics.healthFactor
      : null;
  const priceBufferDelta =
    scenario.metrics.priceBuffer - currentMetrics.priceBuffer;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight">
              Fiyat şoku simülasyonu
            </h2>
            <Badge
              variant="outline"
              className="border-blue-400/20 bg-blue-400/5 text-[10px] text-blue-300"
            >
              Anlık hesaplama
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            ETH fiyatındaki düşüşün teminat değeri, Health Factor ve likidasyon
            riskine etkisini gerçek zamanlı inceleyin.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2.5 sm:items-end">
          <p className="text-xs text-muted-foreground">
            Demo portföy · {formatUsd(currentMetrics.collateralUsd)} teminat /{" "}
            {formatUsd(currentMetrics.debtUsd)} borç
          </p>
          <ShareLinkButton
            getShareUrl={() =>
              buildSimulatorShareUrl(
                window.location.origin,
                window.location.pathname,
                dropPercent,
              )
            }
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
        <Card>
          <CardHeader className="border-b border-white/[0.06]">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle className="text-base">ETH Fiyat Düşüşü</CardTitle>
                <CardDescription>
                  Senaryoyu slider veya hazır presetlerle değiştirin
                </CardDescription>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-risk-high/20 bg-risk-high/10 text-risk-high">
                <ArrowDownRight className="size-[18px]" />
              </span>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Senaryo düşüşü
                  </p>
                  <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
                    %{dropPercent}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Senaryo ETH
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">
                    {formatUsd(scenario.impact.newPriceUsd)}
                  </p>
                </div>
              </div>

              <input
                id="eth-drop"
                type="range"
                min={0}
                max={MAX_DROP_PERCENT}
                step={1}
                value={dropPercent}
                onChange={(event) =>
                  setDropPercent(Number(event.target.value))
                }
                style={{
                  background: `linear-gradient(to right, #f97316 0%, #ef4444 ${(dropPercent / MAX_DROP_PERCENT) * 100}%, rgba(255,255,255,0.10) ${(dropPercent / MAX_DROP_PERCENT) * 100}%)`,
                }}
                className="mt-4 h-3 w-full cursor-pointer appearance-none rounded-full accent-orange-500"
                aria-label="ETH fiyat düşüş yüzdesi"
                aria-valuetext={`%${dropPercent} düşüş`}
              />

              <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                <span>%0</span>
                <span>%{MAX_DROP_PERCENT}</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Hızlı senaryolar
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant={dropPercent === preset ? "secondary" : "outline"}
                    onClick={() => setDropPercent(preset)}
                    className={cn(
                      "tabular-nums",
                      dropPercent === preset &&
                        "border-blue-400/30 bg-blue-500/15 text-blue-200",
                    )}
                  >
                    %{preset}
                  </Button>
                ))}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setDropPercent(0)}
                  className="gap-1.5 text-muted-foreground"
                >
                  <RotateCcw className="size-3.5" />
                  Sıfırla
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
              <div>
                <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Güncel fiyat
                </p>
                <p className="mt-1 text-sm font-semibold tabular-nums">
                  {formatUsd(demoPortfolio.collateral.priceUsd)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Değer değişimi
                </p>
                <p className="mt-1 text-sm font-semibold tabular-nums text-risk-critical">
                  {formatUsd(scenario.impact.changeUsd)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-white/[0.06]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle className="text-base">
                  Health Factor / ETH Fiyatı
                </CardTitle>
                <CardDescription>
                  Fiyat düştükçe likidasyon eşiğine yaklaşma eğrisi
                </CardDescription>
              </div>
              <RiskBadge level={scenario.metrics.riskLevel} />
            </div>
          </CardHeader>
          <CardContent>
            <HealthFactorChart
              collateralAmount={demoPortfolio.collateral.amount}
              debtUsd={demoPortfolio.debt.amountUsd}
              liquidationThreshold={demoPortfolio.liquidationThreshold}
              currentPriceUsd={demoPortfolio.collateral.priceUsd}
              scenarioPriceUsd={scenario.impact.newPriceUsd}
              currentHealthFactor={currentMetrics.healthFactor}
              scenarioHealthFactor={scenario.metrics.healthFactor}
            />
          </CardContent>
        </Card>
      </div>

      <section
        aria-label="Senaryo metrikleri"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-live="polite"
      >
        <ScenarioMetricCard
          label="Teminat Değeri"
          icon={Coins}
          currentValue={formatUsd(currentMetrics.collateralUsd)}
          scenarioValue={formatUsd(scenario.metrics.collateralUsd)}
          hint={`${formatUsd(collateralDelta)} değişim`}
          tone="blue"
        />
        <ScenarioMetricCard
          label="Borç"
          icon={Landmark}
          currentValue={formatUsd(currentMetrics.debtUsd)}
          scenarioValue={formatUsd(scenario.metrics.debtUsd)}
          hint="Fiyat şokundan etkilenmez"
          tone="green"
        />
        <ScenarioMetricCard
          label="Health Factor"
          icon={Gauge}
          currentValue={formatHf(currentMetrics.healthFactor)}
          scenarioValue={formatHf(scenario.metrics.healthFactor)}
          hint={
            healthFactorDelta === null
              ? "Borç yok"
              : `${healthFactorDelta >= 0 ? "+" : ""}${healthFactorDelta.toFixed(2)} değişim`
          }
          tone={scenario.metrics.healthFactor !== null && scenario.metrics.healthFactor < 1 ? "red" : "orange"}
        />
        <ScenarioMetricCard
          label="Risk Durumu"
          icon={ShieldAlert}
          currentValue={currentBand.label}
          scenarioValue={scenarioBand.label}
          hint={severityMeta.description}
          tone={scenarioSeverity === "critical" ? "red" : scenarioSeverity === "high" ? "orange" : "green"}
          badge={<RiskBadge level={scenario.metrics.riskLevel} />}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Card>
          <CardHeader className="border-b border-white/[0.06]">
            <div className="space-y-1">
              <CardTitle className="text-base">Risk Oranları</CardTitle>
              <CardDescription>
                Güncel ve senaryo sonrası LTV ile fiyat tamponu
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <RiskRatioChart
              currentMetrics={currentMetrics}
              scenarioMetrics={scenario.metrics}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-white/[0.06]">
            <div className="space-y-1">
              <CardTitle className="text-base">Senaryo Özeti</CardTitle>
              <CardDescription>
                Engine tarafından hesaplanan kritik eşikler
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-3">
              <SummaryRow
                label="Güncel ETH fiyatı"
                value={formatUsd(demoPortfolio.collateral.priceUsd)}
              />
              <SummaryRow
                label="Senaryo ETH fiyatı"
                value={formatUsd(scenario.impact.newPriceUsd)}
              />
              <SummaryRow
                label="Likidasyon fiyatı"
                value={formatUsd(scenario.metrics.liquidationPrice)}
              />
              <SummaryRow
                label="Senaryo fiyat tamponu"
                value={formatPercent(scenario.metrics.priceBuffer)}
              />
              <SummaryRow
                label="Fiyat tamponu değişimi"
                value={`${priceBufferDelta >= 0 ? "+" : ""}${(priceBufferDelta * 100).toFixed(1)} puan`}
              />
              <SummaryRow
                label="Senaryo LTV"
                value={formatPercent(scenario.metrics.ltv)}
              />
            </dl>

            <div
              className={cn(
                "flex items-start gap-2.5 rounded-xl border p-3.5",
                scenarioSeverity === "critical"
                  ? "border-risk-critical/25 bg-risk-critical/[0.07]"
                  : scenarioSeverity === "high"
                    ? "border-risk-high/25 bg-risk-high/[0.07]"
                    : "border-risk-safe/20 bg-risk-safe/[0.06]",
              )}
            >
              {scenarioSeverity === "critical" || scenarioSeverity === "high" ? (
                <TriangleAlert
                  className={cn(
                    "mt-0.5 size-4 shrink-0",
                    scenarioSeverity === "critical"
                      ? "text-risk-critical"
                      : "text-risk-high",
                  )}
                />
              ) : (
                <Activity className="mt-0.5 size-4 shrink-0 text-risk-safe" />
              )}
              <p className="text-xs leading-relaxed text-muted-foreground">
                {scenario.metrics.healthFactor === null ? (
                  "Borç bulunmuyor; fiyat şoku likidasyon riski oluşturmuyor."
                ) : scenario.metrics.healthFactor < 1 ? (
                  <>
                    Senaryo Health Factor{" "}
                    <span className="font-semibold text-risk-critical">
                      {formatHf(scenario.metrics.healthFactor)}
                    </span>{" "}
                    ile likidasyon bölgesinde. Fiyat{" "}
                    {formatUsd(scenario.metrics.liquidationPrice)} seviyesinin
                    altında.
                  </>
                ) : (
                  <>
                    Senaryo Health Factor{" "}
                    <span className="font-semibold text-foreground">
                      {formatHf(scenario.metrics.healthFactor)}
                    </span>{" "}
                    · {severityMeta.label} sınıfı. Fiyat tamponu{" "}
                    {formatPercent(scenario.metrics.priceBuffer)}.
                  </>
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ScenarioMetricCard({
  label,
  icon: Icon,
  currentValue,
  scenarioValue,
  hint,
  tone,
  badge,
}: {
  label: string;
  icon: LucideIcon;
  currentValue: string;
  scenarioValue: string;
  hint: string;
  tone: keyof typeof TONE_STYLES;
  badge?: ReactNode;
}) {
  return (
    <Card className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            {label}
          </p>
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl border",
              TONE_STYLES[tone],
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
              Güncel
            </p>
            <p className="mt-1 truncate text-sm font-semibold tabular-nums">
              {currentValue}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
              Senaryo
            </p>
            <p className="mt-1 truncate text-sm font-semibold tabular-nums">
              {scenarioValue}
            </p>
          </div>
        </div>

        <div className="flex min-h-6 flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
          {badge}
          <p className="text-[11px] text-muted-foreground">{hint}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{value}</dd>
    </div>
  );
}
