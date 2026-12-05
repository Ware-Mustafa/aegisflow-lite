"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Loader2,
  Scale,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { OptimizerControls } from "@/components/optimizer/optimizer-controls";
import { useOptimizerScenario } from "@/components/optimizer/use-optimizer-scenario";
import { RiskBadge } from "@/components/dashboard/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  AiInsightsResponse,
  AiRiskSnapshot,
} from "@/lib/ai/schema";
import { generateRiskAnalysis, GeminiRequestError } from "@/lib/ai/gemini";
import { buildAiRiskPrompt } from "@/lib/ai/prompt";
import { RISK_SEVERITY_META } from "@/lib/constants";
import { calculatePriceChangeImpact } from "@/lib/engine/price-change";
import { getRiskBand, getRiskSeverity } from "@/lib/engine/risk-level";
import { formatHf, formatPercent, formatUsd } from "@/lib/format";
import type { StrategyEvaluation } from "@/lib/optimizer";
import { demoPortfolio, getPortfolioMetrics } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const DROP_PRESETS = [0, 10, 20, 40] as const;
const MAX_DROP = 60;

type AnalysisState = {
  response: AiInsightsResponse;
  signature: string;
  snapshot: AiRiskSnapshot;
};

async function readJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export function AiWorkspace() {
  const { values, update, reset, result, error: optimizerError } =
    useOptimizerScenario();
  const [dropPercent, setDropPercent] = useState(20);
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [analysisState, setAnalysisState] = useState<AnalysisState | null>(null);

  const currentMetrics = useMemo(() => getPortfolioMetrics(demoPortfolio), []);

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

    return { impact, metrics: getPortfolioMetrics(scenarioPortfolio) };
  }, [dropPercent]);

  const snapshot = useMemo<AiRiskSnapshot | null>(() => {
    if (!result) return null;

    const toMetrics = (
      metrics: typeof currentMetrics,
    ): AiRiskSnapshot["current"] => ({
      collateralUsd: metrics.collateralUsd,
      debtUsd: metrics.debtUsd,
      healthFactor: metrics.healthFactor,
      liquidationPrice: metrics.liquidationPrice,
      ltv: metrics.ltv,
      priceBuffer: metrics.priceBuffer,
      riskLevel: metrics.riskLevel,
    });

    return {
      current: toMetrics(currentMetrics),
      scenario: {
        ...toMetrics(scenario.metrics),
        dropPercent,
        ethPriceUsd: scenario.impact.newPriceUsd,
      },
      optimizer: {
        targetHealthFactor: result.targetHealthFactor,
        selectedStrategy: result.selectedStrategy,
        selectedLabel: result.selected?.label ?? null,
        totalCostUsd: result.totalEstimatedCostUsd,
        withinBudget: result.withinBudget,
        targetReached: result.targetReached,
        rationale: result.rationale,
        alternatives: result.alternatives.map(
          (item: StrategyEvaluation) => ({
            strategy: item.strategy,
            label: item.label,
            feasible: item.feasible,
            totalCostUsd: item.totalCostUsd,
            newHealthFactor: item.newHealthFactor,
            targetReached: item.targetReached,
            withinBudget: item.withinBudget,
            rationale: item.rationale,
          }),
        ),
      },
    };
  }, [currentMetrics, scenario, dropPercent, result]);

  const currentSignature = useMemo(
    () => JSON.stringify({ dropPercent, values }),
    [dropPercent, values],
  );
  const isStale =
    analysisState !== null && analysisState.signature !== currentSignature;

  const scenarioBand = getRiskBand(scenario.metrics.healthFactor);
  const scenarioSeverity = RISK_SEVERITY_META[
    getRiskSeverity(scenario.metrics.healthFactor)
  ];

  async function generateAnalysis() {
    if (!snapshot || loading) return;

    setLoading(true);
    setRequestError(null);

    try {
      // Prefer a direct browser call when a public key is configured at
      // build time. This is what makes the feature work on static hosts
      // (GitHub Pages) where no server route exists. Without it, fall
      // back to the server route (local / Vercel deployments).
      const publicKey = process.env.NEXT_PUBLIC_GOOGLE_AI_API_KEY;

      if (publicKey) {
        const { analysis, model } = await generateRiskAnalysis({
          apiKey: publicKey,
          model: process.env.NEXT_PUBLIC_GOOGLE_AI_MODEL || "gemini-2.5-flash",
          promptText: buildAiRiskPrompt(snapshot),
        });

        setAnalysisState({
          response: {
            analysis,
            model,
            generatedAt: new Date().toISOString(),
          },
          signature: currentSignature,
          snapshot,
        });
        return;
      }

      const response = await fetch("/api/ai-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(snapshot),
      });
      const payload = await readJsonSafely(response);

      if (!response.ok) {
        const message =
          payload && typeof payload === "object" && "error" in payload
            ? String((payload as { error: unknown }).error)
            : "AI analizi üretilemedi. Tekrar deneyin.";
        setRequestError(message);
        return;
      }

      setAnalysisState({
        response: payload as AiInsightsResponse,
        signature: currentSignature,
        snapshot,
      });
    } catch (error) {
      if (error instanceof GeminiRequestError) {
        setRequestError(
          error.status === 503
            ? "AI modeli şu an yoğun. Bir süre sonra tekrar deneyin."
            : error.status === 429
              ? "AI istek limiti doldu. Bir süre sonra tekrar deneyin."
              : error.status === 504
                ? "AI servisine zamanında ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin."
                : error.status === 400 ||
                    error.status === 401 ||
                    error.status === 403
                  ? "AI servisine bağlanılamadı. API anahtarının geçerli olduğunu kontrol edin."
                  : "AI analizi şu anda üretilemiyor. Tekrar deneyin.",
        );
        return;
      }
      setRequestError(
        "AI servisine ulaşılamadı. Uygulamayı yerel sunucuda çalıştırdığınızdan emin olun.",
      );
    } finally {
      setLoading(false);
    }
  }

  const analysis = analysisState?.response.analysis;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
              <Sparkles className="size-5 text-cyan-300" />
              AI Risk Analizi
            </h2>
            <Badge
              variant="outline"
              className="border-cyan-400/25 bg-cyan-400/10 text-[10px] text-cyan-200"
            >
              Gemini 2.5 Flash
            </Badge>
            <Badge
              variant="outline"
              className="border-white/[0.08] bg-white/[0.03] text-[10px] text-muted-foreground"
            >
              Canlı Gemini
            </Badge>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Sayılar risk motorundan gelir; yapay zekâ bu senaryoyu yorumlar,
            stratejileri karşılaştırır ve riskleri özetler. Analiz, engine
            verileriyle doğrudan Gemini üzerinden üretilir.
          </p>
        </div>
        <p className="shrink-0 text-xs text-muted-foreground">
          Demo portföy · {formatUsd(currentMetrics.collateralUsd)} teminat /{" "}
          {formatUsd(currentMetrics.debtUsd)} borç
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-white/[0.06]">
              <div className="space-y-1">
                <CardTitle className="text-base">Fiyat Şoku Senaryosu</CardTitle>
                <CardDescription>
                  AI, seçili düşüş senaryosunun etkisini yorumlar
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    ETH düşüşü
                  </p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                    %{dropPercent}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Senaryo ETH
                  </p>
                  <p className="mt-1 text-base font-semibold tabular-nums">
                    {formatUsd(scenario.impact.newPriceUsd)}
                  </p>
                </div>
              </div>

              <input
                id="ai-drop"
                type="range"
                min={0}
                max={MAX_DROP}
                step={1}
                value={dropPercent}
                onChange={(event) => setDropPercent(Number(event.target.value))}
                style={{
                  background: `linear-gradient(to right, #f97316 0%, #ef4444 ${(dropPercent / MAX_DROP) * 100}%, rgba(255,255,255,0.10) ${(dropPercent / MAX_DROP) * 100}%)`,
                }}
                className="h-3 w-full cursor-pointer appearance-none rounded-full accent-orange-500"
                aria-label="AI analiz senaryosu ETH düşüş yüzdesi"
              />

              <div className="flex flex-wrap gap-2">
                {DROP_PRESETS.map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant={dropPercent === preset ? "secondary" : "outline"}
                    onClick={() => setDropPercent(preset)}
                    className={cn(
                      "tabular-nums",
                      dropPercent === preset &&
                        "border-orange-400/30 bg-orange-500/15 text-orange-200",
                    )}
                  >
                    %{preset}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <OptimizerControls
            values={values}
            onChange={update}
            onReset={reset}
            title="Strateji Parametreleri"
            description="AI, bu hedef ve bütçe için strateji karşılaştırmasını yorumlar."
          />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-white/[0.06]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle className="text-base">Analiz Bağlamı</CardTitle>
                  <CardDescription>
                    Engine tarafından hesaplanan güncel değerler
                  </CardDescription>
                </div>
                <RiskBadge level={scenario.metrics.riskLevel} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <ContextTile
                  label="Güncel HF"
                  value={formatHf(currentMetrics.healthFactor)}
                />
                <ContextTile
                  label={`Senaryo HF (%${dropPercent})`}
                  value={formatHf(scenario.metrics.healthFactor)}
                  accent={
                    scenario.metrics.healthFactor !== null &&
                    scenario.metrics.healthFactor < 1
                  }
                />
                <ContextTile
                  label="Likidasyon Fiyatı"
                  value={formatUsd(scenario.metrics.liquidationPrice)}
                />
                <ContextTile
                  label="Fiyat Tamponu"
                  value={formatPercent(scenario.metrics.priceBuffer)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span>
                  Senaryo bandı:{" "}
                  <span className="font-medium text-foreground">
                    {scenarioBand.label}
                  </span>
                </span>
                <span>
                  Senaryo LTV:{" "}
                  <span className="font-medium text-foreground tabular-nums">
                    {formatPercent(scenario.metrics.ltv)}
                  </span>
                </span>
                <span>
                  Önerilen strateji:{" "}
                  <span className="font-medium text-foreground">
                    {result?.selected
                      ? `${result.selected.label} · ${formatUsd(result.totalEstimatedCostUsd)}`
                      : result
                        ? "Uygun strateji yok"
                        : "—"}
                  </span>
                </span>
              </div>

              {optimizerError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-200"
                >
                  {optimizerError}
                </p>
              ) : null}

              <Button
                type="button"
                size="lg"
                className="w-full gap-2 sm:w-auto"
                onClick={generateAnalysis}
                disabled={!snapshot || loading}
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                {loading ? "AI analiz üretiyor…" : "AI Risk Analizini Üret"}
              </Button>

              {requestError ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm leading-relaxed text-red-200"
                >
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  {requestError}
                </p>
              ) : null}

              {loading ? (
                <div
                  className="space-y-2"
                  aria-busy="true"
                  aria-label="AI analizi üretiliyor"
                >
                  <div className="h-20 animate-pulse rounded-xl bg-white/[0.04]" />
                  <div className="h-28 animate-pulse rounded-xl bg-white/[0.04]" />
                </div>
              ) : null}
            </CardContent>
          </Card>

          {analysis ? (
            <div className="space-y-6">
              {isStale ? (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-relaxed text-amber-200"
                >
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  Girdiler değişti; aşağıdaki analiz önceki senaryoya ait.
                  Güncel sonuç için yeniden üretin.
                </p>
              ) : null}

              <Card className="border-cyan-400/20 bg-gradient-to-b from-cyan-400/[0.07] to-transparent">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-lg leading-snug">
                      {analysis.headline}
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className="shrink-0 border-cyan-400/25 bg-cyan-400/10 text-cyan-200"
                    >
                      {scenarioSeverity.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {analysis.summary}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Model: {analysisState.response.model} ·{" "}
                    {new Intl.DateTimeFormat("tr-TR", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(analysisState.response.generatedAt))}
                    {" · "}Senaryo: %{analysisState.snapshot.scenario.dropPercent}{" "}
                    düşüş, hedef HF {analysisState.snapshot.optimizer.targetHealthFactor}
                  </p>
                </CardContent>
              </Card>

              <div className="grid gap-6 lg:grid-cols-2">
                <ListCard
                  title="Risk Sürücüleri"
                  icon={ShieldAlert}
                  items={analysis.riskDrivers}
                  itemClassName="text-risk-high"
                />
                <ListCard
                  title="İzlenecekler"
                  icon={Eye}
                  items={analysis.watchouts}
                  itemClassName="text-amber-300"
                />
              </div>

              <Card>
                <CardHeader className="border-b border-white/[0.06]">
                  <div className="flex items-center gap-2.5">
                    <Scale className="size-4 text-cyan-300" />
                    <CardTitle className="text-base">
                      Strateji Karşılaştırması (AI Yorumu)
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.strategyVerdicts.map((verdict) => {
                    const alternative =
                      analysisState.snapshot.optimizer.alternatives.find(
                        (item) => item.strategy === verdict.strategy,
                      );
                    return (
                      <div
                        key={verdict.strategy}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-medium">{verdict.label}</p>
                          <Badge
                            variant="outline"
                            className={cn(
                              alternative?.feasible
                                ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                                : "border-white/[0.08] bg-white/[0.03] text-muted-foreground",
                            )}
                          >
                            {verdict.verdict}
                          </Badge>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {verdict.reason}
                        </p>
                        {alternative ? (
                          <p className="mt-2 text-[11px] text-muted-foreground tabular-nums">
                            Maliyet {formatUsd(alternative.totalCostUsd)} · Yeni HF{" "}
                            {formatHf(alternative.newHealthFactor)} ·{" "}
                            {alternative.feasible ? "Uygun" : "Uygun değil"}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              <ListCard
                title="Öneriler"
                icon={CheckCircle2}
                items={analysis.recommendations}
                itemClassName="text-emerald-300"
              />

              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Sayılar risk motorundan gelir; yorum yapay zekâya aittir ve
                yatırım tavsiyesi değildir.
              </p>
            </div>
          ) : !loading ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                <Sparkles className="size-6 text-cyan-300" />
                <p className="text-sm font-medium">Henüz analiz üretilmedi</p>
                <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                  Sol taraftan senaryo ve strateji parametrelerini seçip
                  “AI Risk Analizini Üret” butonuna basın.
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ContextTile({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <p className="truncate text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 truncate text-base font-semibold tabular-nums",
          accent && "text-risk-critical",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function ListCard({
  title,
  icon: Icon,
  items,
  itemClassName,
}: {
  title: string;
  icon: typeof ShieldAlert;
  items: string[];
  itemClassName: string;
}) {
  if (items.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <Icon className={cn("size-4", itemClassName)} />
          <CardTitle className="text-base">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2.5">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground"
            >
              <span
                aria-hidden="true"
                className={cn("mt-2 size-1.5 shrink-0 rounded-full bg-current", itemClassName)}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
