export type OptimizationStrategy =
  | "debt-repayment"
  | "collateral-addition"
  | "combined";

export type SelectedStrategy = OptimizationStrategy | "none";

export type OptimizerInput = {
  /** Mevcut teminat miktarı (ETH) */
  collateralAmount: number;
  /** ETH birim fiyatı (USD) */
  ethPriceUsd: number;
  /** Mevcut borç (USDC ≈ USD) */
  debtUsd: number;
  /** Likidasyon eşiği (0–1 arası, örn. 0.825) */
  liquidationThreshold: number;
  /** Ulaşılmak istenen Health Factor (> 1) */
  targetHealthFactor: number;
  /** Toplam risk bütçesi (USD); işlem maliyeti dahil */
  maxBudgetUsd: number;
  /** Tahmini toplam işlem maliyeti (USD) */
  transactionCostUsd: number;
  /**
   * Kullanıcının borç geri ödemesi için ayırabileceği maksimum USD.
   * Varsayılan: mevcut borcun tamamı.
   *
   * Bu kısıt, yalnızca teminat ekleme veya kombinasyon stratejisinin
   * seçilebilmesi için gereklidir. Doğrusal maliyet modelinde, kısıt yoksa
   * saf borç geri ödeme matematiksel olarak her zaman en ucuz stratejidir.
   */
  maxDebtRepaymentUsd?: number;
};

export type StrategyEvaluation = {
  strategy: OptimizationStrategy;
  label: string;
  /** Strateji bu senaryoda uygulanabilir mi? */
  applicable: boolean;
  /** Strateji kapsamında yapılan borç geri ödemesi (USD) */
  debtRepaymentUsd: number;
  /** Eklenen teminatın USD değeri */
  additionalCollateralUsd: number;
  /** Eklenen teminat miktarı (ETH) */
  additionalCollateralAmount: number;
  /** Strateji sonrası borç (USD) */
  newDebtUsd: number;
  /** Strateji sonrası teminat değeri (USD) */
  newCollateralUsd: number;
  /** Strateji sonrası Health Factor; borç yoksa `null` */
  newHealthFactor: number | null;
  /** Borç geri ödemesi + ek teminat (işlem maliyeti hariç) */
  capitalCostUsd: number;
  /** Bu strateji için tahmini işlem maliyeti */
  transactionCostUsd: number;
  /** Sermaye + işlem maliyeti */
  totalCostUsd: number;
  /** Toplam maliyet bütçe içinde mi? */
  withinBudget: boolean;
  /** Hedef Health Factor'e ulaşıldı mı? */
  targetReached: boolean;
  /** Uygulanabilir + hedefe ulaşır + bütçe içinde */
  feasible: boolean;
  /** İnsan okunabilir gerekçe */
  rationale: string;
};

export type OptimizerResult = {
  currentHealthFactor: number | null;
  currentCollateralUsd: number;
  currentDebtUsd: number;
  targetHealthFactor: number;
  selectedStrategy: SelectedStrategy;
  /** Seçilen strateji; işlem gerekmiyorsa veya hiçbiri uygun değilse `null` */
  selected: StrategyEvaluation | null;
  /** Seçilen stratejinin borç geri ödemesi (USD) */
  debtRepaymentUsd: number;
  /** Seçilen stratejinin ek teminat değeri (USD) */
  additionalCollateralUsd: number;
  /** Seçilen stratejinin ek teminat miktarı (ETH) */
  additionalCollateralAmount: number;
  /** Seçilen strateji sonrası Health Factor */
  newHealthFactor: number | null;
  /** Seçilen stratejinin toplam maliyeti; uygulanabilir strateji yoksa `null` */
  totalEstimatedCostUsd: number | null;
  /** Seçilen strateji bütçe içinde mi? */
  withinBudget: boolean;
  /** Seçilen strateji hedefe ulaşıyor mu? */
  targetReached: boolean;
  /** Yalnızca borç geri ödeme ile hedefe ulaşmak için gereken tutar */
  requiredDebtRepaymentUsd: number;
  /** Yalnızca teminat ekleme ile hedefe ulaşmak için gereken USD değeri */
  requiredAdditionalCollateralUsd: number;
  /** Yalnızca teminat ekleme ile gereken ETH miktarı */
  requiredAdditionalCollateralAmount: number;
  /** Üç stratejinin karşılaştırması (uygunluk ve maliyete göre sıralı) */
  alternatives: StrategyEvaluation[];
  /** Seçim veya başarısızlık için okunabilir açıklama */
  rationale: string;
};
