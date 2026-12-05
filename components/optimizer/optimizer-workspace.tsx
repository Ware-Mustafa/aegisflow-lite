"use client";

import { Badge } from "@/components/ui/badge";
import { ShareLinkButton } from "@/components/shared/share-link-button";
import { buildOptimizerShareUrl } from "@/lib/scenarios/url-state";

import { OptimizerControls } from "./optimizer-controls";
import { RecommendationPanel } from "./recommendation-panel";
import { RequiredAmountsCard } from "./required-amounts-card";
import { StrategyCard } from "./strategy-card";
import { useOptimizerScenario } from "./use-optimizer-scenario";

export function OptimizerWorkspace() {
  const { values, update, reset, result, error } = useOptimizerScenario();

  const budgetUsd = parseInputNumber(values.maxBudgetUsd) ?? 0;
  const feasibleCount =
    result?.alternatives.filter((item) => item.feasible).length ?? 0;
  const recommendedStrategy = result?.selected?.strategy ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight">
              Koruma stratejisi optimizer
            </h2>
            <Badge
              variant="outline"
              className="border-blue-400/20 bg-blue-400/5 text-[10px] text-blue-300"
            >
              Engine bağlı
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Hedef Health Factor&apos;e ulaşan borç geri ödeme, teminat ekleme ve
            kombinasyon seçeneklerini bütçenize göre karşılaştırın.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2.5 sm:items-end">
          <p className="text-xs text-muted-foreground">
            Demo portföy · HF{" "}
            {result ? result.currentHealthFactor?.toFixed(2) ?? "∞" : "—"} /{" "}
            {result ? result.currentDebtUsd.toLocaleString("en-US") : "—"} USDC
            borç
          </p>
          <ShareLinkButton
            getShareUrl={() =>
              buildOptimizerShareUrl(
                window.location.origin,
                window.location.pathname,
                values,
              )
            }
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
        <OptimizerControls
          values={values}
          onChange={update}
          onReset={reset}
        />

        <div className="space-y-6">
          <RecommendationPanel
            result={result}
            error={error}
            budgetUsd={budgetUsd}
            targetHealthFactor={result?.targetHealthFactor ?? 0}
          />
          <RequiredAmountsCard result={result} />
        </div>
      </div>

      <section aria-label="Strateji karşılaştırması" className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-base font-semibold tracking-tight">
              Strateji karşılaştırması
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Uygun stratejiler önce; ardından bütçe veya hedef nedeniyle
              elenen alternatifler gösterilir.
            </p>
          </div>
          <Badge
            variant="outline"
            className={
              feasibleCount > 0
                ? "border-risk-safe/30 bg-risk-safe/10 text-risk-safe"
                : "border-risk-critical/30 bg-risk-critical/10 text-risk-critical"
            }
          >
            {feasibleCount} uygun strateji
          </Badge>
        </div>

        {result ? (
          <div className="grid gap-4 lg:grid-cols-3">
            {result.alternatives.map((evaluation) => (
              <StrategyCard
                key={evaluation.strategy}
                evaluation={evaluation}
                recommended={evaluation.strategy === recommendedStrategy}
                targetHealthFactor={result.targetHealthFactor}
                budgetUsd={budgetUsd}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-6 text-center text-sm text-muted-foreground">
            Geçerli girdilerle strateji karşılaştırması burada görünecek.
          </div>
        )}
      </section>
    </div>
  );
}

function parseInputNumber(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (normalized === "") return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}
