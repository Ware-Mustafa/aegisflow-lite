import { EngineValidationError } from "@/lib/engine/errors";
import {
  calculateCollateralValue,
  calculateHealthFactor,
} from "@/lib/engine/health-factor";
import {
  assertFiniteNumber,
  assertFiniteResult,
  assertLiquidationThreshold,
  assertNonNegative,
  assertPositive,
} from "@/lib/engine/validation";

import type {
  OptimizationStrategy,
  OptimizerInput,
  OptimizerResult,
  StrategyEvaluation,
} from "./types";

const HEALTH_FACTOR_EPSILON = 1e-9;
const MONEY_EPSILON = 1e-6;

const STRATEGY_LABELS: Record<OptimizationStrategy, string> = {
  "debt-repayment": "Borç Geri Ödeme",
  "collateral-addition": "Teminat Ekleme",
  combined: "Kombine Strateji",
};

/**
 * Eşit maliyetli stratejilerde deterministik seçim sırası:
 * borç geri ödeme → teminat ekleme → kombinasyon.
 */
const STRATEGY_PRIORITY: Record<OptimizationStrategy, number> = {
  "debt-repayment": 0,
  "collateral-addition": 1,
  combined: 2,
};

type NormalizedOptimizerInput = Required<OptimizerInput>;

type EvaluationParams = {
  strategy: OptimizationStrategy;
  applicable?: boolean;
  debtRepaymentUsd: number;
  additionalCollateralUsd: number;
  additionalCollateralAmount: number;
  newDebtUsd: number;
  newCollateralUsd: number;
  newHealthFactor: number | null;
  capitalCostUsd: number;
  transactionCostUsd: number;
  withinBudget: boolean;
  targetReached: boolean;
  rationale: string;
};

function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

function formatHf(value: number | null): string {
  return value === null ? "∞" : value.toFixed(2);
}

function formatEth(value: number): string {
  return `${value.toFixed(4)} ETH`;
}

function normalizeInput(input: OptimizerInput): NormalizedOptimizerInput {
  assertNonNegative(input.collateralAmount, "Teminat adedi");
  assertPositive(input.ethPriceUsd, "ETH fiyatı");
  assertNonNegative(input.debtUsd, "Borç");
  assertLiquidationThreshold(input.liquidationThreshold);

  assertFiniteNumber(input.targetHealthFactor, "Hedef Health Factor");
  if (input.targetHealthFactor <= 1) {
    throw new EngineValidationError(
      "Hedef Health Factor 1'den büyük olmalıdır.",
    );
  }

  assertNonNegative(input.maxBudgetUsd, "Maksimum risk bütçesi");
  assertNonNegative(input.transactionCostUsd, "Tahmini işlem maliyeti");

  const maxDebtRepaymentUsd = input.maxDebtRepaymentUsd ?? input.debtUsd;
  assertNonNegative(maxDebtRepaymentUsd, "Maksimum borç geri ödemesi");

  if (maxDebtRepaymentUsd > input.debtUsd + MONEY_EPSILON) {
    throw new EngineValidationError(
      "Maksimum borç geri ödemesi mevcut borcu aşamaz.",
    );
  }

  return {
    ...input,
    maxDebtRepaymentUsd: Math.min(maxDebtRepaymentUsd, input.debtUsd),
  };
}

function createEvaluation(params: EvaluationParams): StrategyEvaluation {
  const applicable = params.applicable ?? true;
  const totalCostUsd = assertFiniteResult(
    params.capitalCostUsd + params.transactionCostUsd,
    "Toplam tahmini maliyet",
  );

  return {
    strategy: params.strategy,
    label: STRATEGY_LABELS[params.strategy],
    applicable,
    debtRepaymentUsd: params.debtRepaymentUsd,
    additionalCollateralUsd: params.additionalCollateralUsd,
    additionalCollateralAmount: params.additionalCollateralAmount,
    newDebtUsd: params.newDebtUsd,
    newCollateralUsd: params.newCollateralUsd,
    newHealthFactor: params.newHealthFactor,
    capitalCostUsd: params.capitalCostUsd,
    transactionCostUsd: params.transactionCostUsd,
    totalCostUsd,
    withinBudget: applicable ? params.withinBudget : false,
    targetReached: applicable ? params.targetReached : false,
    feasible:
      applicable && params.targetReached && params.withinBudget,
    rationale: params.rationale,
  };
}

function sortEvaluations(
  evaluations: StrategyEvaluation[],
): StrategyEvaluation[] {
  return [...evaluations].sort((a, b) => {
    if (a.feasible !== b.feasible) return a.feasible ? -1 : 1;
    if (a.applicable !== b.applicable) return a.applicable ? -1 : 1;

    if (Math.abs(a.totalCostUsd - b.totalCostUsd) > MONEY_EPSILON) {
      return a.totalCostUsd - b.totalCostUsd;
    }

    return STRATEGY_PRIORITY[a.strategy] - STRATEGY_PRIORITY[b.strategy];
  });
}

function budgetNote(
  withinBudget: boolean,
  totalCostUsd: number,
  maxBudgetUsd: number,
): string {
  if (withinBudget) return "";

  return ` Tahmini maliyet ${formatMoney(totalCostUsd)}, bütçeyi ${formatMoney(
    totalCostUsd - maxBudgetUsd,
  )} aşıyor.`;
}

function createNoActionAlternatives(
  collateralUsd: number,
  debtUsd: number,
  currentHealthFactor: number | null,
): StrategyEvaluation[] {
  const rationale =
    "Hedef Health Factor zaten karşılanıyor; ek işlem gerekmiyor.";

  return sortEvaluations(
    (["debt-repayment", "collateral-addition", "combined"] as const).map(
      (strategy) =>
        createEvaluation({
          strategy,
          debtRepaymentUsd: 0,
          additionalCollateralUsd: 0,
          additionalCollateralAmount: 0,
          newDebtUsd: debtUsd,
          newCollateralUsd: collateralUsd,
          newHealthFactor: currentHealthFactor,
          capitalCostUsd: 0,
          transactionCostUsd: 0,
          withinBudget: true,
          targetReached: true,
          rationale,
        }),
    ),
  );
}

/**
 * Kullanıcının mevcut pozisyonu, hedef Health Factor'ü ve bütçesi için
 * en düşük maliyetli uygun koruma stratejisini hesaplar.
 *
 * Algoritma:
 * 1. Girdileri ve motor varsayımlarını doğrular.
 * 2. Hedefe yalnızca borç geri ödeme / yalnızca teminat ekleme ile
 *    ulaşmak için gereken tutarları kapalı formüllerle hesaplar.
 * 3. Borç geri ödeme limitini (varsa) uygular.
 * 4. Kombinasyon seçeneğini, borç geri ödeme limiti bağlayıcıysa
 *    "önce limit kadar borç öde, kalanını teminatla kapat" olarak kurar.
 * 5. Her strateji için yeni HF, maliyet ve bütçe uygunluğunu hesaplar.
 * 6. Uygun stratejileri maliyete göre sıralar; eşitlikte deterministik
 *    öncelik sırasını kullanır.
 *
 * Not: Doğrusal maliyet modelinde, borç geri ödeme limiti yoksa saf borç
 * geri ödeme matematiksel olarak her zaman en ucuz stratejidir. Bu nedenle
 * `maxDebtRepaymentUsd` opsiyonel bir kısıt olarak sunulur.
 */
export function optimizeStrategy(input: OptimizerInput): OptimizerResult {
  const normalized = normalizeInput(input);
  const {
    collateralAmount,
    ethPriceUsd,
    debtUsd,
    liquidationThreshold,
    targetHealthFactor,
    maxBudgetUsd,
    transactionCostUsd,
    maxDebtRepaymentUsd,
  } = normalized;

  const collateralUsd = calculateCollateralValue({
    collateralAmount,
    priceUsd: ethPriceUsd,
  });

  const currentHealthFactor = calculateHealthFactor({
    collateralUsd,
    debtUsd,
    liquidationThreshold,
  });

  const targetAlreadyMet =
    currentHealthFactor === null ||
    currentHealthFactor + HEALTH_FACTOR_EPSILON >= targetHealthFactor;

  if (targetAlreadyMet) {
    const alternatives = createNoActionAlternatives(
      collateralUsd,
      debtUsd,
      currentHealthFactor,
    );

    const rationale =
      debtUsd === 0
        ? "Borç bulunmuyor; Health Factor tanımsız ve likidasyon riski yok. Ek işlem gerekmiyor."
        : `Mevcut Health Factor ${formatHf(
            currentHealthFactor,
          )}, hedef ${targetHealthFactor.toFixed(
            2,
          )} değerinin üzerinde. Ek borç geri ödemesi veya teminat eklemesi gerekmiyor.`;

    return {
      currentHealthFactor,
      currentCollateralUsd: collateralUsd,
      currentDebtUsd: debtUsd,
      targetHealthFactor,
      selectedStrategy: "none",
      selected: null,
      debtRepaymentUsd: 0,
      additionalCollateralUsd: 0,
      additionalCollateralAmount: 0,
      newHealthFactor: currentHealthFactor,
      totalEstimatedCostUsd: 0,
      withinBudget: true,
      targetReached: true,
      requiredDebtRepaymentUsd: 0,
      requiredAdditionalCollateralUsd: 0,
      requiredAdditionalCollateralAmount: 0,
      alternatives,
      rationale,
    };
  }

  const requiredDebtRepaymentUsd = assertFiniteResult(
    Math.max(
      0,
      debtUsd -
        (collateralUsd * liquidationThreshold) / targetHealthFactor,
    ),
    "Gerekli borç geri ödemesi",
  );

  const requiredAdditionalCollateralUsd = assertFiniteResult(
    Math.max(
      0,
      (targetHealthFactor * debtUsd) / liquidationThreshold -
        collateralUsd,
    ),
    "Gerekli ek teminat değeri",
  );

  const requiredAdditionalCollateralAmount = assertFiniteResult(
    requiredAdditionalCollateralUsd / ethPriceUsd,
    "Gerekli ek teminat miktarı",
  );

  // A) Borç geri ödeme: limit kadar öde, yeni HF'yi hesapla.
  const debtRepaymentUsd = Math.min(
    requiredDebtRepaymentUsd,
    maxDebtRepaymentUsd,
  );
  const debtNewDebtUsd = Math.max(0, debtUsd - debtRepaymentUsd);
  const debtNewHealthFactor = calculateHealthFactor({
    collateralUsd,
    debtUsd: debtNewDebtUsd,
    liquidationThreshold,
  });
  const debtTargetReached =
    debtNewHealthFactor === null ||
    debtNewHealthFactor + HEALTH_FACTOR_EPSILON >= targetHealthFactor;
  const debtApplicable = maxDebtRepaymentUsd > 0;
  const debtTransactionCostUsd = debtApplicable
    ? transactionCostUsd
    : 0;
  const debtTotalCostUsd = debtRepaymentUsd + debtTransactionCostUsd;
  const debtWithinBudget =
    debtApplicable && debtTotalCostUsd <= maxBudgetUsd + MONEY_EPSILON;

  const debtRationale = debtApplicable
    ? debtTargetReached
      ? `Hedef HF'ye ulaşmak için ${formatMoney(
          debtRepaymentUsd,
        )} borç geri ödemesi yeterli. Yeni HF ${formatHf(
          debtNewHealthFactor,
        )}.`
      : `Borç geri ödeme limiti ${formatMoney(
          maxDebtRepaymentUsd,
        )}; hedef için ${formatMoney(
          requiredDebtRepaymentUsd,
        )} gerekiyor. Bu strateji tek başına hedefe ulaşamıyor.`
    : "Borç geri ödeme limiti 0; bu strateji uygulanamaz.";

  const debtEvaluation = createEvaluation({
    strategy: "debt-repayment",
    applicable: debtApplicable,
    debtRepaymentUsd,
    additionalCollateralUsd: 0,
    additionalCollateralAmount: 0,
    newDebtUsd: debtNewDebtUsd,
    newCollateralUsd: collateralUsd,
    newHealthFactor: debtNewHealthFactor,
    capitalCostUsd: debtRepaymentUsd,
    transactionCostUsd: debtTransactionCostUsd,
    withinBudget: debtWithinBudget,
    targetReached: debtTargetReached,
    rationale: debtApplicable
      ? debtRationale +
        budgetNote(debtWithinBudget, debtTotalCostUsd, maxBudgetUsd)
      : debtRationale,
  });

  // B) Teminat ekleme: hedef HF için gereken ek teminatı doğrudan hesapla.
  const collateralNewCollateralUsd =
    collateralUsd + requiredAdditionalCollateralUsd;
  const collateralNewHealthFactor = calculateHealthFactor({
    collateralUsd: collateralNewCollateralUsd,
    debtUsd,
    liquidationThreshold,
  });
  const collateralTargetReached =
    collateralNewHealthFactor === null ||
    collateralNewHealthFactor + HEALTH_FACTOR_EPSILON >=
      targetHealthFactor;
  const collateralTotalCostUsd =
    requiredAdditionalCollateralUsd + transactionCostUsd;
  const collateralWithinBudget =
    collateralTotalCostUsd <= maxBudgetUsd + MONEY_EPSILON;

  const collateralEvaluation = createEvaluation({
    strategy: "collateral-addition",
    debtRepaymentUsd: 0,
    additionalCollateralUsd: requiredAdditionalCollateralUsd,
    additionalCollateralAmount: requiredAdditionalCollateralAmount,
    newDebtUsd: debtUsd,
    newCollateralUsd: collateralNewCollateralUsd,
    newHealthFactor: collateralNewHealthFactor,
    capitalCostUsd: requiredAdditionalCollateralUsd,
    transactionCostUsd,
    withinBudget: collateralWithinBudget,
    targetReached: collateralTargetReached,
    rationale:
      `Hedef HF'ye ulaşmak için ${formatMoney(
        requiredAdditionalCollateralUsd,
      )} (${formatEth(
        requiredAdditionalCollateralAmount,
      )}) ek teminat gerekiyor. Yeni HF ${formatHf(
        collateralNewHealthFactor,
      )}.` +
      budgetNote(
        collateralWithinBudget,
        collateralTotalCostUsd,
        maxBudgetUsd,
      ),
  });

  // C) Kombinasyon:
  // - Borç limiti hedefe yetiyorsa, karşılaştırma için yarı yarıya bir
  //   dağılım kurulur (saf borç geri ödeme daha ucuz olduğu için seçilmez).
  // - Borç limiti hedefe yetmiyorsa, limit kadar borç ödenir; kalan fark
  //   teminat eklenerek kapatılır. Bu, limit bağlayıcıyken en ucuz
  //   kombinasyondur.
  let combinedEvaluation: StrategyEvaluation;

  if (maxDebtRepaymentUsd <= 0) {
    combinedEvaluation = createEvaluation({
      strategy: "combined",
      applicable: false,
      debtRepaymentUsd: 0,
      additionalCollateralUsd: 0,
      additionalCollateralAmount: 0,
      newDebtUsd: debtUsd,
      newCollateralUsd: collateralUsd,
      newHealthFactor: currentHealthFactor,
      capitalCostUsd: 0,
      transactionCostUsd: 0,
      withinBudget: false,
      targetReached: false,
      rationale:
        "Borç geri ödeme limiti 0 olduğu için kombine strateji uygulanamaz; yalnızca teminat eklenebilir.",
    });
  } else {
    const debtLimitBinds =
      requiredDebtRepaymentUsd > maxDebtRepaymentUsd;
    const combinedDebtRepaymentUsd = debtLimitBinds
      ? maxDebtRepaymentUsd
      : requiredDebtRepaymentUsd / 2;
    const combinedNewDebtUsd =
      debtUsd - combinedDebtRepaymentUsd;

    const combinedAdditionalCollateralUsd = assertFiniteResult(
      Math.max(
        0,
        (targetHealthFactor * combinedNewDebtUsd) /
          liquidationThreshold -
          collateralUsd,
      ),
      "Kombine ek teminat değeri",
    );
    const combinedAdditionalCollateralAmount = assertFiniteResult(
      combinedAdditionalCollateralUsd / ethPriceUsd,
      "Kombine ek teminat miktarı",
    );
    const combinedNewCollateralUsd =
      collateralUsd + combinedAdditionalCollateralUsd;
    const combinedNewHealthFactor = calculateHealthFactor({
      collateralUsd: combinedNewCollateralUsd,
      debtUsd: combinedNewDebtUsd,
      liquidationThreshold,
    });
    const combinedTargetReached =
      combinedNewHealthFactor === null ||
      combinedNewHealthFactor + HEALTH_FACTOR_EPSILON >=
        targetHealthFactor;
    const combinedCapitalCostUsd =
      combinedDebtRepaymentUsd + combinedAdditionalCollateralUsd;
    const combinedTotalCostUsd =
      combinedCapitalCostUsd + transactionCostUsd;
    const combinedWithinBudget =
      combinedTotalCostUsd <= maxBudgetUsd + MONEY_EPSILON;

    const combinedRationale = debtLimitBinds
      ? `Borç geri ödeme limiti ${formatMoney(
          maxDebtRepaymentUsd,
        )}; bu limit kullanıldıktan sonra hedefe ulaşmak için ${formatMoney(
          combinedAdditionalCollateralUsd,
        )} (${formatEth(
          combinedAdditionalCollateralAmount,
        )}) ek teminat gerekiyor. Yeni HF ${formatHf(
          combinedNewHealthFactor,
        )}.`
      : `Borç geri ödemenin yarısı (${formatMoney(
          combinedDebtRepaymentUsd,
        )}) ve ${formatMoney(
          combinedAdditionalCollateralUsd,
        )} ek teminat ile hedefe ulaşılır. Doğrusal maliyet modelinde saf borç geri ödeme daha ucuz olduğu için bu seçenek yalnızca karşılaştırma amaçlıdır.`;

    combinedEvaluation = createEvaluation({
      strategy: "combined",
      debtRepaymentUsd: combinedDebtRepaymentUsd,
      additionalCollateralUsd: combinedAdditionalCollateralUsd,
      additionalCollateralAmount: combinedAdditionalCollateralAmount,
      newDebtUsd: combinedNewDebtUsd,
      newCollateralUsd: combinedNewCollateralUsd,
      newHealthFactor: combinedNewHealthFactor,
      capitalCostUsd: combinedCapitalCostUsd,
      transactionCostUsd,
      withinBudget: combinedWithinBudget,
      targetReached: combinedTargetReached,
      rationale:
        combinedRationale +
        budgetNote(
          combinedWithinBudget,
          combinedTotalCostUsd,
          maxBudgetUsd,
        ),
    });
  }

  const alternatives = sortEvaluations([
    debtEvaluation,
    collateralEvaluation,
    combinedEvaluation,
  ]);

  const selected = alternatives.find((item) => item.feasible) ?? null;

  if (selected === null) {
    const targetReaching = alternatives
      .filter((item) => item.applicable && item.targetReached)
      .sort((a, b) => a.totalCostUsd - b.totalCostUsd);
    const cheapest = targetReaching[0];

    const rationale = cheapest
      ? `Hiçbir strateji bütçeye sığmıyor. Hedefe ulaşan en düşük maliyetli seçenek ${
          cheapest.label
        } ve ${formatMoney(
          cheapest.totalCostUsd,
        )}; bütçe ${formatMoney(maxBudgetUsd)}.`
      : "Hedefe ulaşan uygulanabilir bir strateji bulunamadı.";

    return {
      currentHealthFactor,
      currentCollateralUsd: collateralUsd,
      currentDebtUsd: debtUsd,
      targetHealthFactor,
      selectedStrategy: "none",
      selected: null,
      debtRepaymentUsd: 0,
      additionalCollateralUsd: 0,
      additionalCollateralAmount: 0,
      newHealthFactor: currentHealthFactor,
      totalEstimatedCostUsd: null,
      withinBudget: false,
      targetReached: false,
      requiredDebtRepaymentUsd,
      requiredAdditionalCollateralUsd,
      requiredAdditionalCollateralAmount,
      alternatives,
      rationale,
    };
  }

  return {
    currentHealthFactor,
    currentCollateralUsd: collateralUsd,
    currentDebtUsd: debtUsd,
    targetHealthFactor,
    selectedStrategy: selected.strategy,
    selected,
    debtRepaymentUsd: selected.debtRepaymentUsd,
    additionalCollateralUsd: selected.additionalCollateralUsd,
    additionalCollateralAmount: selected.additionalCollateralAmount,
    newHealthFactor: selected.newHealthFactor,
    totalEstimatedCostUsd: selected.totalCostUsd,
    withinBudget: selected.withinBudget,
    targetReached: selected.targetReached,
    requiredDebtRepaymentUsd,
    requiredAdditionalCollateralUsd,
    requiredAdditionalCollateralAmount,
    alternatives,
    rationale: `${selected.label} seçildi: ${
      selected.rationale
    } Toplam tahmini maliyet ${formatMoney(
      selected.totalCostUsd,
    )}; bütçe ${formatMoney(maxBudgetUsd)}.`,
  };
}
