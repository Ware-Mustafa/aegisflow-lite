import type { LucideIcon } from "lucide-react";
import {
  CheckCircle2,
  Coins,
  Landmark,
  Layers3,
  Sparkles,
  TriangleAlert,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatAmount, formatHf, formatUsd } from "@/lib/format";
import type {
  OptimizationStrategy,
  StrategyEvaluation,
} from "@/lib/optimizer";
import { cn } from "@/lib/utils";

const STRATEGY_META: Record<
  OptimizationStrategy,
  { icon: LucideIcon; iconClassName: string; description: string }
> = {
  "debt-repayment": {
    icon: Landmark,
    iconClassName: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    description: "Borcu azaltarak Health Factor'ü yükseltir.",
  },
  "collateral-addition": {
    icon: Coins,
    iconClassName: "border-cyan-500/20 bg-cyan-500/10 text-cyan-300",
    description: "ETH teminat ekleyerek likidasyon tamponu oluşturur.",
  },
  combined: {
    icon: Layers3,
    iconClassName: "border-violet-500/20 bg-violet-500/10 text-violet-300",
    description: "Borç geri ödemesi ve teminat eklemesini birlikte kullanır.",
  },
};

type StrategyCardProps = {
  evaluation: StrategyEvaluation;
  recommended: boolean;
  targetHealthFactor: number;
  budgetUsd: number;
};

export function StrategyCard({
  evaluation,
  recommended,
  targetHealthFactor,
  budgetUsd,
}: StrategyCardProps) {
  const meta = STRATEGY_META[evaluation.strategy];
  const Icon = meta.icon;
  const status = getStatus(evaluation, recommended);
  const StatusIcon = status.icon;
  const budgetUsage =
    budgetUsd > 0
      ? Math.min(100, (evaluation.totalCostUsd / budgetUsd) * 100)
      : evaluation.totalCostUsd > 0
        ? 100
        : 0;

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-colors",
        recommended
          ? "bg-gradient-to-b from-blue-500/[0.09] to-transparent ring-2 ring-blue-400/40"
          : "hover:ring-foreground/20",
      )}
      aria-label={`${evaluation.label} stratejisi${recommended ? ", önerilen" : ""}`}
    >
      {recommended ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-300/70 to-transparent"
        />
      ) : null}

      <CardHeader className="border-b border-white/[0.06]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl border",
                meta.iconClassName,
              )}
            >
              <Icon className="size-[18px]" />
            </span>
            <div className="min-w-0 space-y-1">
              <CardTitle className="truncate text-base">
                {evaluation.label}
              </CardTitle>
              <CardDescription className="text-xs">
                {meta.description}
              </CardDescription>
            </div>
          </div>
          <Badge
            variant="outline"
            className={cn("h-6 shrink-0 gap-1.5 px-2 text-[10px]", status.className)}
          >
            <StatusIcon className="size-3" />
            {status.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Tahmini toplam maliyet
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
                {formatUsd(evaluation.totalCostUsd)}
              </p>
            </div>
            <p
              className={cn(
                "text-xs font-medium",
                evaluation.withinBudget
                  ? "text-risk-safe"
                  : "text-risk-critical",
              )}
            >
              {evaluation.withinBudget ? "Bütçe içinde" : "Bütçe dışı"}
            </p>
          </div>

          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className={cn(
                "h-full rounded-full",
                evaluation.withinBudget
                  ? "bg-gradient-to-r from-blue-500 to-cyan-400"
                  : "bg-risk-critical",
              )}
              style={{ width: `${budgetUsage}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground">
            Bütçe kullanımı %{budgetUsage.toFixed(0)} · İşlem maliyeti{" "}
            {formatUsd(evaluation.transactionCostUsd)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
          <Metric
            label="Borç geri ödemesi"
            value={formatUsd(evaluation.debtRepaymentUsd)}
          />
          <Metric
            label="Ek teminat"
            value={formatUsd(evaluation.additionalCollateralUsd)}
            subValue={
              evaluation.additionalCollateralUsd > 0
                ? `${formatAmount(evaluation.additionalCollateralAmount, 4)} ETH`
                : undefined
            }
          />
          <Metric
            label="Yeni Health Factor"
            value={formatHf(evaluation.newHealthFactor)}
            subValue={`Hedef ${targetHealthFactor.toFixed(2)}`}
          />
          <Metric
            label="Hedef durumu"
            value={evaluation.targetReached ? "Ulaşıldı" : "Ulaşılamadı"}
            valueClassName={
              evaluation.targetReached
                ? "text-risk-safe"
                : "text-risk-warning"
            }
          />
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          {evaluation.rationale}
        </p>
      </CardContent>
    </Card>
  );
}

function Metric({
  label,
  value,
  subValue,
  valueClassName,
}: {
  label: string;
  value: string;
  subValue?: string;
  valueClassName?: string;
}) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-sm font-semibold tabular-nums",
          valueClassName,
        )}
      >
        {value}
      </p>
      {subValue ? (
        <p className="text-[10px] text-muted-foreground">{subValue}</p>
      ) : null}
    </div>
  );
}

function getStatus(evaluation: StrategyEvaluation, recommended: boolean) {
  if (recommended) {
    return {
      label: "Önerilen",
      icon: Sparkles,
      className: "border-blue-400/30 bg-blue-400/10 text-blue-200",
    };
  }

  if (!evaluation.applicable) {
    return {
      label: "Uygulanamaz",
      icon: XCircle,
      className: "border-white/10 bg-white/[0.03] text-muted-foreground",
    };
  }

  if (!evaluation.targetReached) {
    return {
      label: "Hedefe ulaşmıyor",
      icon: TriangleAlert,
      className: "border-risk-warning/30 bg-risk-warning/10 text-risk-warning",
    };
  }

  if (!evaluation.withinBudget) {
    return {
      label: "Bütçe dışı",
      icon: XCircle,
      className: "border-risk-critical/30 bg-risk-critical/10 text-risk-critical",
    };
  }

  return {
    label: "Uygun",
    icon: CheckCircle2,
    className: "border-risk-safe/30 bg-risk-safe/10 text-risk-safe",
  };
}
