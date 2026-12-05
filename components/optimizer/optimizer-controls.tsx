"use client";

import { useId, type ReactNode } from "react";
import { Info, RotateCcw, SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatUsd } from "@/lib/format";
import { demoPortfolio } from "@/lib/portfolio";

import type { OptimizerFormValues } from "./use-optimizer-scenario";

const TARGET_PRESETS = ["1.25", "1.50", "2.00"] as const;

type OptimizerControlsProps = {
  values: OptimizerFormValues;
  onChange: (field: keyof OptimizerFormValues, value: string) => void;
  onReset: () => void;
  title?: string;
  description?: string;
};

export function OptimizerControls({
  values,
  onChange,
  onReset,
  title = "Optimizer Girdileri",
  description = "Hedefinizi ve risk bütçenizi ayarlayın; sonuçlar anında hesaplanır.",
}: OptimizerControlsProps) {
  const id = useId();

  return (
    <Card>
      <CardHeader className="border-b border-white/[0.06]">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
            <SlidersHorizontal className="size-[18px]" />
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id={`${id}-target`}
            label="Hedef Health Factor"
            hint="1.00 üzerinde olmalıdır"
          >
            <Input
              id={`${id}-target`}
              type="number"
              inputMode="decimal"
              min={1.01}
              max={10}
              step={0.05}
              value={values.targetHealthFactor}
              onChange={(event) =>
                onChange("targetHealthFactor", event.target.value)
              }
              aria-describedby={`${id}-target-hint`}
            />
          </Field>

          <Field
            id={`${id}-budget`}
            label="Risk Bütçesi (USD)"
            hint="İşlem maliyeti dahil"
          >
            <Input
              id={`${id}-budget`}
              type="number"
              inputMode="decimal"
              min={0}
              step={100}
              value={values.maxBudgetUsd}
              onChange={(event) =>
                onChange("maxBudgetUsd", event.target.value)
              }
              aria-describedby={`${id}-budget-hint`}
            />
          </Field>

          <Field
            id={`${id}-max-debt`}
            label="Maks. Borç Geri Ödemesi"
            hint={`Varsayılan: ${formatUsd(demoPortfolio.debt.amountUsd)}`}
          >
            <Input
              id={`${id}-max-debt`}
              type="number"
              inputMode="decimal"
              min={0}
              max={demoPortfolio.debt.amountUsd}
              step={100}
              value={values.maxDebtRepaymentUsd}
              onChange={(event) =>
                onChange("maxDebtRepaymentUsd", event.target.value)
              }
              aria-describedby={`${id}-max-debt-hint`}
            />
          </Field>

          <Field
            id={`${id}-tx`}
            label="İşlem Maliyeti (USD)"
            hint="Strateji başına bir kez"
          >
            <Input
              id={`${id}-tx`}
              type="number"
              inputMode="decimal"
              min={0}
              step={1}
              value={values.transactionCostUsd}
              onChange={(event) =>
                onChange("transactionCostUsd", event.target.value)
              }
              aria-describedby={`${id}-tx-hint`}
            />
          </Field>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Hedef presetleri
            </p>
            <Badge
              variant="outline"
              className="h-4 border-white/10 bg-white/[0.02] px-1.5 text-[9px] text-muted-foreground"
            >
              HF
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {TARGET_PRESETS.map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={
                  values.targetHealthFactor === preset ? "secondary" : "outline"
                }
                onClick={() => onChange("targetHealthFactor", preset)}
                className={
                  values.targetHealthFactor === preset
                    ? "border-blue-400/30 bg-blue-500/15 text-blue-200"
                    : undefined
                }
              >
                HF {preset}
              </Button>
            ))}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onReset}
              className="ml-auto gap-1.5 text-muted-foreground"
            >
              <RotateCcw className="size-3.5" />
              Sıfırla
            </Button>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
          <Info className="mt-0.5 size-4 shrink-0 text-blue-400" />
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Kombinasyon ve teminat stratejilerini görmek için maksimum borç
            geri ödemesini düşürün. Tüm tutarlar ve Health Factor değerleri
            optimizer engine tarafından hesaplanır.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="text-xs font-medium text-foreground"
      >
        {label}
      </label>
      {children}
      <p id={`${id}-hint`} className="text-[10px] text-muted-foreground">
        {hint}
      </p>
    </div>
  );
}
