"use client";

import { useMemo } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { RiskBadge } from "@/components/dashboard/risk-badge";
import { OptimizerControls } from "@/components/optimizer/optimizer-controls";
import { useOptimizerScenario } from "@/components/optimizer/use-optimizer-scenario";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatAmount, formatHf, formatPercent, formatUsd } from "@/lib/format";
import type { OptimizerResult, StrategyEvaluation } from "@/lib/optimizer";
import { demoPortfolio, getPortfolioMetrics } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

export function InsightsWorkspace() {
  const { values, update, reset, result, error } = useOptimizerScenario();
  const currentMetrics = useMemo(
    () => getPortfolioMetrics(demoPortfolio),
    [],
  );
  const budgetUsd = parseInputNumber(values.maxBudgetUsd) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight">
              Karar içgörüleri
            </h2>
            <Badge
              variant="outline"
              className="border-amber-400/20 bg-amber-400/5 text-[10px] text-amber-300"
            >
              Açıklanabilir öneri
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Optimizer&apos;ın neden bu stratejiyi seçtiğini, alternatifleri neden
            elediğini ve bütçe sınırında ne olduğunu adım adım görün.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Demo portföy · {formatUsd(currentMetrics.collateralUsd)} teminat /{" "}
          {formatUsd(currentMetrics.debtUsd)} borç
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <OptimizerControls
          values={values}
          onChange={update}
          onReset={reset}
          title="Senaryo Girdileri"
          description="Hedefi ve bütçeyi değiştirerek kararın nasıl değiştiğini izleyin."
        />

        <DecisionSummary
          result={result}
          error={error}
          budgetUsd={budgetUsd}
        />
      </div>

      {result ? (
        result.targetReached && !result.selected ? (
          <RiskSnapshot result={result} currentMetrics={currentMetrics} />
        ) : (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <StrategyComparison
              result={result}
              budgetUsd={budgetUsd}
            />
            <RiskSnapshot
              result={result}
              currentMetrics={currentMetrics}
            />
          </div>
        )
      ) : null}
    </div>
  );
}

function DecisionSummary({
  result,
  error,
  budgetUsd,
}: {
  result: OptimizerResult | null;
  error: string | null;
  budgetUsd: number;
}) {
  if (error) {
    return (
      <Card
        role="alert"
        className="border-risk-critical/25 bg-risk-critical/[0.06]"
      >
        <CardHeader className="border-b border-risk-critical/15">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-risk-critical/25 bg-risk-critical/10 text-risk-critical">
              <CircleAlert className="size-[18px]" />
            </span>
            <div className="space-y-1">
              <CardTitle className="text-base">Girdileri kontrol edin</CardTitle>
              <CardDescription>{error}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Geçerli bir hedef HF, bütçe, borç limiti ve işlem maliyeti girerek
            karar analizini yeniden oluşturun.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Analiz bekleniyor</CardTitle>
          <CardDescription>
            Geçerli girdiler girildiğinde karar gerekçesi burada görünecek.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (result.selected) {
    const selected = result.selected;
    const feasible = result.alternatives.filter((item) => item.feasible);
    const alternatives = result.alternatives.filter(
      (item) => item.strategy !== selected.strategy,
    );

    return (
      <Card className="relative overflow-hidden border-blue-400/25 bg-gradient-to-br from-blue-500/[0.12] via-transparent to-cyan-400/[0.04]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-300/80 to-transparent"
        />
        <CardHeader className="border-b border-white/[0.08]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-300/30 bg-blue-400/15 text-blue-200">
                <Lightbulb className="size-[18px]" />
              </span>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">
                    Neden bu strateji?
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className="border-blue-300/30 bg-blue-400/10 text-[10px] text-blue-100"
                  >
                    <Sparkles className="size-3" />
                    Önerilen
                  </Badge>
                </div>
                <CardDescription className="text-sm font-medium text-foreground">
                  {selected.label}
                </CardDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className="border-risk-safe/30 bg-risk-safe/10 text-risk-safe"
            >
              <ShieldCheck className="size-3" />
              Bütçe içinde
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {result.rationale}
          </p>

          <div className="space-y-2">
            <Factor
              icon={CheckCircle2}
              label="Hedef Health Factor"
              value={`${formatHf(selected.newHealthFactor)} ≥ ${result.targetHealthFactor.toFixed(2)}`}
            />
            <Factor
              icon={CheckCircle2}
              label="Risk bütçesi"
              value={`${formatUsd(selected.totalCostUsd)} ≤ ${formatUsd(budgetUsd)}`}
            />
            <Factor
              icon={CheckCircle2}
              label="Maliyet sıralaması"
              value={
                feasible.length > 1
                  ? `${feasible.length} uygun strateji içinde en düşük`
                  : "Hedefe ulaşan tek uygun strateji"
              }
            />
            <Factor
              icon={CheckCircle2}
              label="Strateji mekaniği"
              value={describeMechanics(selected)}
            />
          </div>

          <div className="space-y-2 border-t border-white/[0.08] pt-4">
            <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Diğer alternatifler neden elendi?
            </p>
            {alternatives.map((evaluation) => (
              <div
                key={evaluation.strategy}
                className="flex items-start gap-2.5 rounded-lg border border-white/[0.06] bg-black/10 p-2.5"
              >
                <XCircle className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs font-medium">{evaluation.label}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                    {explainAlternative(evaluation, budgetUsd, selected)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (result.targetReached) {
    return (
      <Card className="border-risk-safe/25 bg-risk-safe/[0.06]">
        <CardHeader className="border-b border-risk-safe/15">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-risk-safe/25 bg-risk-safe/10 text-risk-safe">
              <ShieldCheck className="size-[18px]" />
            </span>
            <div className="space-y-1">
              <CardTitle className="text-base">Koruma gerekmiyor</CardTitle>
              <CardDescription>
                Mevcut Health Factor hedefin üzerinde.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {result.rationale}
          </p>
          <div className="rounded-lg border border-risk-safe/15 bg-risk-safe/[0.05] p-3 text-xs text-muted-foreground">
            İşlem yapılmadığı için tahmini maliyet{" "}
            <span className="font-semibold text-risk-safe">$0.00</span>. Bütçe
            kullanılmıyor.
          </div>
        </CardContent>
      </Card>
    );
  }

  const closest = [...result.alternatives]
    .filter((item) => item.targetReached)
    .sort((a, b) => a.totalCostUsd - b.totalCostUsd)[0];

  return (
    <Card
      role="alert"
      className="border-risk-critical/25 bg-risk-critical/[0.06]"
    >
      <CardHeader className="border-b border-risk-critical/15">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-risk-critical/25 bg-risk-critical/10 text-risk-critical">
            <TriangleAlert className="size-[18px]" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-base">
              Uygun strateji bulunamadı
            </CardTitle>
            <CardDescription>
              Hedefe ulaşan hiçbir strateji bütçeye sığmıyor.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          {result.rationale}
        </p>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-white/[0.08] bg-black/10 p-3">
            <p className="text-[10px] text-muted-foreground">
              Mevcut risk bütçesi
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums">
              {formatUsd(budgetUsd)}
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.08] bg-black/10 p-3">
            <p className="text-[10px] text-muted-foreground">
              En yakın hedefe ulaşan maliyet
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums">
              {closest ? formatUsd(closest.totalCostUsd) : "—"}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {result.alternatives.map((evaluation) => (
            <div
              key={evaluation.strategy}
              className="flex items-start gap-2.5 rounded-lg border border-white/[0.06] bg-black/10 p-2.5"
            >
              <XCircle className="mt-0.5 size-3.5 shrink-0 text-risk-critical" />
              <div className="min-w-0">
                <p className="text-xs font-medium">{evaluation.label}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                  {explainAlternative(evaluation, budgetUsd, null)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Çözüm için risk bütçesini artırın, hedef Health Factor&apos;ü düşürün
          veya borç geri ödeme limitini yükseltin.
        </p>
      </CardContent>
    </Card>
  );
}

function StrategyComparison({
  result,
  budgetUsd,
}: {
  result: OptimizerResult;
  budgetUsd: number;
}) {
  return (
    <Card>
      <CardHeader className="border-b border-white/[0.06]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">Strateji Karşılaştırması</CardTitle>
            <CardDescription>
              Tüm alternatifler, maliyet ve hedef durumu
            </CardDescription>
          </div>
          <Badge
            variant="outline"
            className="border-white/10 bg-white/[0.02] text-[10px] text-muted-foreground"
          >
            {result.alternatives.length} alternatif
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {result.alternatives.map((evaluation) => {
          const selected =
            result.selected?.strategy === evaluation.strategy;
          return (
            <div
              key={evaluation.strategy}
              className={cn(
                "flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between",
                selected
                  ? "border-blue-400/30 bg-blue-500/[0.08]"
                  : "border-white/[0.06] bg-white/[0.02]",
              )}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{evaluation.label}</p>
                  {selected ? (
                    <Badge
                      variant="outline"
                      className="h-5 border-blue-300/30 bg-blue-400/10 px-1.5 text-[9px] text-blue-100"
                    >
                      Önerilen
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {explainAlternative(evaluation, budgetUsd, result.selected)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4 sm:text-right">
                <div>
                  <p className="text-[10px] text-muted-foreground">Maliyet</p>
                  <p className="text-sm font-semibold tabular-nums">
                    {formatUsd(evaluation.totalCostUsd)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Yeni HF</p>
                  <p className="text-sm font-semibold tabular-nums">
                    {formatHf(evaluation.newHealthFactor)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function RiskSnapshot({
  result,
  currentMetrics,
}: {
  result: OptimizerResult;
  currentMetrics: ReturnType<typeof getPortfolioMetrics>;
}) {
  return (
    <Card>
      <CardHeader className="border-b border-white/[0.06]">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">Mevcut Risk Görünümü</CardTitle>
            <CardDescription>
              Kararın dayandığı portföy metrikleri
            </CardDescription>
          </div>
          <RiskBadge level={currentMetrics.riskLevel} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <SnapshotMetric
            label="Health Factor"
            value={formatHf(result.currentHealthFactor)}
          />
          <SnapshotMetric
            label="Teminat Değeri"
            value={formatUsd(result.currentCollateralUsd)}
          />
          <SnapshotMetric
            label="Borç"
            value={formatUsd(result.currentDebtUsd)}
          />
          <SnapshotMetric
            label="Likidasyon Fiyatı"
            value={formatUsd(currentMetrics.liquidationPrice)}
          />
          <SnapshotMetric
            label="LTV"
            value={formatPercent(currentMetrics.ltv)}
          />
          <SnapshotMetric
            label="Fiyat Tamponu"
            value={formatPercent(currentMetrics.priceBuffer)}
          />
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-muted-foreground">
          Hedef HF <span className="font-medium text-foreground">{result.targetHealthFactor.toFixed(2)}</span>{" "}
          için gerekli borç geri ödemesi{" "}
          <span className="font-medium text-foreground">
            {formatUsd(result.requiredDebtRepaymentUsd)}
          </span>
          ; gerekli ek teminat{" "}
          <span className="font-medium text-foreground">
            {formatUsd(result.requiredAdditionalCollateralUsd)}
          </span>{" "}
          ({formatAmount(result.requiredAdditionalCollateralAmount, 4)} ETH).
        </div>
      </CardContent>
    </Card>
  );
}

function Factor({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-white/[0.06] bg-black/10 p-2.5">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-risk-safe" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-xs font-medium">{value}</p>
      </div>
    </div>
  );
}

function SnapshotMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function describeMechanics(evaluation: StrategyEvaluation): string {
  const parts: string[] = [];

  if (evaluation.debtRepaymentUsd > 0) {
    parts.push(`${formatUsd(evaluation.debtRepaymentUsd)} borç geri ödemesi`);
  }

  if (evaluation.additionalCollateralUsd > 0) {
    parts.push(
      `${formatUsd(evaluation.additionalCollateralUsd)} (${formatAmount(
        evaluation.additionalCollateralAmount,
        4,
      )} ETH) teminat eklemesi`,
    );
  }

  return parts.length > 0 ? parts.join(" + ") : "İşlem gerekmiyor";
}

function explainAlternative(
  evaluation: StrategyEvaluation,
  budgetUsd: number,
  selected: StrategyEvaluation | null,
): string {
  if (!evaluation.applicable) {
    return "Borç geri ödeme limiti 0 olduğu için uygulanamaz.";
  }

  if (!evaluation.targetReached) {
    return `Hedefe ulaşmıyor; yeni HF ${formatHf(evaluation.newHealthFactor)}.`;
  }

  if (!evaluation.withinBudget) {
    return `Bütçe dışı; ${formatUsd(evaluation.totalCostUsd)} > ${formatUsd(budgetUsd)}.`;
  }

  if (selected && selected.strategy !== evaluation.strategy) {
    return `Uygun ancak daha pahalı; ${formatUsd(evaluation.totalCostUsd)}.`;
  }

  return "Hedefe ulaşıyor ve bütçe içinde.";
}

function parseInputNumber(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (normalized === "") return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}
