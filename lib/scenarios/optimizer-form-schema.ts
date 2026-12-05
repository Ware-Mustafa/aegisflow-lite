import { z } from "zod";

/**
 * Form-layer validation for the optimizer inputs.
 *
 * This schema only checks that each field is a finite number. Range and
 * domain rules (e.g. target HF > 1, non-negative budget) stay in the
 * optimizer engine, so error semantics do not change.
 */

function numericField(message: string) {
  return z
    .string()
    .refine(
      (value) =>
        value.trim() !== "" &&
        Number.isFinite(Number(value.trim().replace(",", "."))),
      { message },
    )
    .transform((value) => Number(value.trim().replace(",", ".")));
}

export const optimizerFormSchema = z.object({
  targetHealthFactor: numericField(
    "Hedef Health Factor geçerli bir sayı olmalıdır.",
  ),
  maxBudgetUsd: numericField(
    "Risk bütçesi geçerli bir sayı olmalıdır.",
  ),
  transactionCostUsd: numericField(
    "İşlem maliyeti geçerli bir sayı olmalıdır.",
  ),
  maxDebtRepaymentUsd: numericField(
    "Maksimum borç geri ödemesi geçerli bir sayı olmalıdır.",
  ),
});

export type ParsedOptimizerForm = z.infer<typeof optimizerFormSchema>;

export type OptimizerFormParseResult =
  | { success: true; data: ParsedOptimizerForm }
  | { success: false; error: string };

export function parseOptimizerForm(values: {
  targetHealthFactor: string;
  maxBudgetUsd: string;
  transactionCostUsd: string;
  maxDebtRepaymentUsd: string;
}): OptimizerFormParseResult {
  const parsed = optimizerFormSchema.safeParse(values);

  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  return {
    success: false,
    error: parsed.error.issues[0]?.message ?? "Girdiler kontrol edilmelidir.",
  };
}
