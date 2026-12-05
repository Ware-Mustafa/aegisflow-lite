import { z } from "zod";

/**
 * URL-backed scenario state.
 *
 * These helpers are intentionally pure and framework-free: the workspace
 * components only hydrate from / sync to `window.location`, while parsing
 * and serialization rules live here and are unit-tested.
 */

export const SIMULATOR_DROP_PARAM = "drop";
export const SIMULATOR_MAX_DROP_PERCENT = 60;
export const SIMULATOR_DEFAULT_DROP_PERCENT = 20;

const dropPercentSchema = z.coerce
  .number()
  .finite()
  .transform((value) =>
    Math.max(
      0,
      Math.min(
        SIMULATOR_MAX_DROP_PERCENT,
        Math.round(value),
      ),
    ),
  );

export function parseDropPercent(
  value: string | null | undefined,
): number {
  if (value === null || value === undefined || value.trim() === "") {
    return SIMULATOR_DEFAULT_DROP_PERCENT;
  }

  const parsed = dropPercentSchema.safeParse(
    value.trim().replace(",", "."),
  );

  return parsed.success
    ? parsed.data
    : SIMULATOR_DEFAULT_DROP_PERCENT;
}

export function simulatorSearchParams(
  dropPercent: number,
  defaults?: { dropPercent: number },
): URLSearchParams {
  const params = new URLSearchParams();
  const normalized = parseDropPercent(String(dropPercent));

  // Keep the URL clean when the scenario is exactly the default one.
  if (!defaults || normalized !== defaults.dropPercent) {
    params.set(SIMULATOR_DROP_PARAM, String(normalized));
  }

  return params;
}

export function buildSimulatorShareUrl(
  origin: string,
  pathname: string,
  dropPercent: number,
): string {
  const params = simulatorSearchParams(dropPercent);
  return `${origin}${pathname}?${params.toString()}`;
}

export type OptimizerScenarioField =
  | "targetHealthFactor"
  | "maxBudgetUsd"
  | "maxDebtRepaymentUsd"
  | "transactionCostUsd";

export type OptimizerScenarioValues = Record<
  OptimizerScenarioField,
  string
>;

const OPTIMIZER_PARAM_FIELDS: ReadonlyArray<
  readonly [param: string, field: OptimizerScenarioField]
> = [
  ["hf", "targetHealthFactor"],
  ["budget", "maxBudgetUsd"],
  ["maxDebt", "maxDebtRepaymentUsd"],
  ["tx", "transactionCostUsd"],
];

function parseNonNegativeNumber(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".");
  if (normalized === "") return null;

  const value = Number(normalized);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function parseOptimizerScenarioParams(
  params: URLSearchParams,
  defaults: OptimizerScenarioValues,
): OptimizerScenarioValues {
  const result: OptimizerScenarioValues = { ...defaults };

  for (const [param, field] of OPTIMIZER_PARAM_FIELDS) {
    const raw = params.get(param);
    if (raw === null) continue;

    const parsed = parseNonNegativeNumber(raw);
    if (parsed !== null) {
      // Normalize e.g. "1,50" -> "1.5" while keeping user-friendly values.
      result[field] = String(parsed);
    }
  }

  return result;
}

export function optimizerScenarioSearchParams(
  values: OptimizerScenarioValues,
  defaults?: OptimizerScenarioValues,
): URLSearchParams {
  const params = new URLSearchParams();

  for (const [param, field] of OPTIMIZER_PARAM_FIELDS) {
    const value = values[field].trim().replace(",", ".");
    if (value === "") continue;
    if (defaults && value === defaults[field].trim().replace(",", ".")) {
      continue;
    }
    params.set(param, value);
  }

  return params;
}

export function buildOptimizerShareUrl(
  origin: string,
  pathname: string,
  values: OptimizerScenarioValues,
): string {
  const params = optimizerScenarioSearchParams(values);
  const query = params.toString();
  return query ? `${origin}${pathname}?${query}` : `${origin}${pathname}`;
}
