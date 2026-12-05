import {
  CircleAlert,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatHf, formatUsd } from "@/lib/format";
import type { OptimizerResult } from "@/lib/optimizer";
import { cn } from "@/lib/utils";

type RecommendationPanelProps = {
  result: OptimizerResult | null;
  error: string | null;
  budgetUsd: number;
  targetHealthFactor: number;
};

export function RecommendationPanel({
  result,
  error,
  budgetUsd,
  targetHealthFactor,
}: RecommendationPanelProps) {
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
            Hedef Health Factor 1.00&apos;den büyük olmalı; bütçe, borç geri
            ödemesi ve işlem maliyeti negatif olamaz.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sonuç bekleniyor</CardTitle>
          <CardDescription>
            Hedef HF ve bütçe girildiğinde öneri burada görünecek.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (result.selected) {
    const selected = result.selected;
    const feasibleCount = result.alternatives.filter(
      (item) => item.feasible,
    ).length;
    const budgetUsage =
      budgetUsd > 0
        ? Math.min(100, (selected.totalCostUsd / budgetUsd) * 100)
        : 100;

    return (
      <Card
        className="relative overflow-hidden border-blue-400/25 bg-gradient-to-br from-blue-500/[0.12] via-transparent to-cyan-400/[0.04]"
        aria-live="polite"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-300/80 to-transparent"
        />
        <CardHeader className="border-b border-white/[0.08]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-300/30 bg-blue-400/15 text-blue-200">
                <Sparkles className="size-[18px]" />
              </span>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">
                    Önerilen strateji
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className="border-blue-300/30 bg-blue-400/10 text-[10px] text-blue-100"
                  >
                    En düşük uygun maliyet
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
              Hedef + bütçe uygun
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {result.rationale}
          </p>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.08] bg-black/10 p-3">
            <SummaryMetric
              label="Toplam maliyet"
              value={formatUsd(selected.totalCostUsd)}
            />
            <SummaryMetric
              label="Yeni HF"
              value={formatHf(selected.newHealthFactor)}
              hint={`Hedef ${targetHealthFactor.toFixed(2)}`}
            />
            <SummaryMetric
              label="Bütçe kullanımı"
              value={`%${budgetUsage.toFixed(0)}`}
              hint={formatUsd(budgetUsd)}
            />
          </div>

          <div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-cyan-300"
                style={{ width: `${budgetUsage}%` }}
              />
            </div>
            <p className="mt-1.5 text-[10px] text-muted-foreground">
              {feasibleCount > 1
                ? `${feasibleCount} uygun strateji arasından en düşük toplam maliyet.`
                : "Hedefe ulaşan tek uygun strateji."}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (result.targetReached) {
    return (
      <Card
        className="border-risk-safe/25 bg-risk-safe/[0.06]"
        aria-live="polite"
      >
        <CardHeader className="border-b border-risk-safe/15">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-risk-safe/25 bg-risk-safe/10 text-risk-safe">
              <ShieldCheck className="size-[18px]" />
            </span>
            <div className="space-y-1">
              <CardTitle className="text-base">
                Koruma gerekmiyor
              </CardTitle>
              <CardDescription>
                Mevcut Health Factor hedefin üzerinde.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {result.rationale}
          </p>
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
              Hedefe ulaşan hiçbir strateji mevcut bütçeye sığmıyor.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs leading-relaxed text-muted-foreground">
          {result.rationale}
        </p>
        {closest ? (
          <div className="rounded-lg border border-white/[0.08] bg-black/10 p-3 text-xs">
            <p className="text-muted-foreground">
              Hedefe ulaşan en düşük maliyetli seçenek
            </p>
            <p className="mt-1 font-medium text-foreground">
              {closest.label} · {formatUsd(closest.totalCostUsd)}
            </p>
            <p className="mt-0.5 text-muted-foreground">
              Bütçe {formatUsd(budgetUsd)} · Eksik{" "}
              {formatUsd(Math.max(0, closest.totalCostUsd - budgetUsd))}
            </p>
          </div>
        ) : null}
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Bütçeyi artırmayı, hedef Health Factor&apos;ü düşürmeyi veya borç geri
          ödeme limitini yükseltmeyi deneyin.
        </p>
      </CardContent>
    </Card>
  );
}

function SummaryMetric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
      {hint ? (
        <p className={cn("text-[10px] text-muted-foreground")}>{hint}</p>
      ) : null}
    </div>
  );
}
