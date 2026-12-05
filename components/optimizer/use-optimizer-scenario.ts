"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { optimizeStrategy } from "@/lib/optimizer";
import type { OptimizerResult } from "@/lib/optimizer";
import { demoPortfolio } from "@/lib/portfolio";
import { parseOptimizerForm } from "@/lib/scenarios/optimizer-form-schema";
import {
  optimizerScenarioSearchParams,
  parseOptimizerScenarioParams,
  type OptimizerScenarioValues,
} from "@/lib/scenarios/url-state";

export type OptimizerFormValues = OptimizerScenarioValues;

export type OptimizerComputation =
  | { result: OptimizerResult; error: null }
  | { result: null; error: string };

export const DEFAULT_OPTIMIZER_FORM: OptimizerFormValues = {
  targetHealthFactor: "1.50",
  maxBudgetUsd: "6000",
  maxDebtRepaymentUsd: String(demoPortfolio.debt.amountUsd),
  transactionCostUsd: "50",
};

export function useOptimizerScenario() {
  const searchParams = useSearchParams();

  // Initial state comes from the URL so scenarios are shareable / reload-safe.
  // Pages using this hook are wrapped in a Suspense boundary (required by
  // Next.js for `useSearchParams` in static pages).
  const [values, setValues] = useState<OptimizerFormValues>(() =>
    parseOptimizerScenarioParams(
      new URLSearchParams(searchParams.toString()),
      DEFAULT_OPTIMIZER_FORM,
    ),
  );

  // Keep the URL in sync (debounced) without a navigation or re-render loop.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const query = optimizerScenarioSearchParams(
        values,
        DEFAULT_OPTIMIZER_FORM,
      ).toString();
      const url = query
        ? `${window.location.pathname}?${query}`
        : window.location.pathname;
      window.history.replaceState(null, "", url);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [values]);

  const update = useCallback(
    (field: keyof OptimizerFormValues, value: string) => {
      setValues((previous) => ({ ...previous, [field]: value }));
    },
    [],
  );

  const reset = useCallback(() => {
    setValues(DEFAULT_OPTIMIZER_FORM);
  }, []);

  const computation = useMemo<OptimizerComputation>(() => {
    const parsed = parseOptimizerForm({
      targetHealthFactor: values.targetHealthFactor,
      maxBudgetUsd: values.maxBudgetUsd,
      transactionCostUsd: values.transactionCostUsd,
      // Empty means "use the full debt" (existing behaviour, kept intact).
      maxDebtRepaymentUsd:
        values.maxDebtRepaymentUsd.trim() === ""
          ? String(demoPortfolio.debt.amountUsd)
          : values.maxDebtRepaymentUsd,
    });

    if (!parsed.success) {
      return { result: null, error: parsed.error };
    }

    try {
      return {
        result: optimizeStrategy({
          collateralAmount: demoPortfolio.collateral.amount,
          ethPriceUsd: demoPortfolio.collateral.priceUsd,
          debtUsd: demoPortfolio.debt.amountUsd,
          liquidationThreshold: demoPortfolio.liquidationThreshold,
          targetHealthFactor: parsed.data.targetHealthFactor,
          maxBudgetUsd: parsed.data.maxBudgetUsd,
          transactionCostUsd: parsed.data.transactionCostUsd,
          maxDebtRepaymentUsd: parsed.data.maxDebtRepaymentUsd,
        }),
        error: null,
      };
    } catch (error) {
      return {
        result: null,
        error:
          error instanceof Error
            ? error.message
            : "Optimizer hesaplaması tamamlanamadı.",
      };
    }
  }, [values]);

  return {
    values,
    update,
    reset,
    ...computation,
  };
}
