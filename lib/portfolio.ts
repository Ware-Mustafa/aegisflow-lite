import type { RiskLevel } from "@/lib/constants";
import {
  calculateCollateralValue,
  calculateHealthFactor,
  calculateLiquidationPrice,
} from "@/lib/engine/health-factor";
import { getRiskLevel } from "@/lib/engine/risk-level";

export type PortfolioAsset = {
  symbol: string;
  name: string;
  amount: number;
  priceUsd: number;
};

export type PortfolioDebt = {
  symbol: string;
  name: string;
  amountUsd: number;
};

export type Portfolio = {
  collateral: PortfolioAsset;
  debt: PortfolioDebt;
  /** Likidasyon eşiği (0–1) */
  liquidationThreshold: number;
  /** Protokolün izin verdiği maksimum LTV (0–1) */
  maxLtv: number;
  /** Likidasyon cezası (0–1) */
  liquidationPenalty: number;
  network: {
    name: string;
    status: "demo" | "coming-soon";
  };
};

/**
 * Hackathon demo portföyü.
 * 10 ETH × $3,000 = $30,000 teminat, $22,000 USDC borç.
 * HF = (30,000 × 0.825) / 22,000 ≈ 1.13
 */
export const demoPortfolio: Portfolio = {
  collateral: {
    symbol: "ETH",
    name: "Ethereum",
    amount: 10,
    priceUsd: 3000,
  },
  debt: {
    symbol: "USDC",
    name: "USD Coin",
    amountUsd: 22000,
  },
  liquidationThreshold: 0.825,
  maxLtv: 0.8,
  liquidationPenalty: 0.05,
  network: {
    name: "Monad Testnet",
    status: "demo",
  },
};

export type PortfolioMetrics = {
  collateralUsd: number;
  debtUsd: number;
  ltv: number;
  /** Borç yoksa `null` (likidasyon riski yok). */
  healthFactor: number | null;
  /** Borç yoksa veya teminat adedi 0 ise `null`. */
  liquidationPrice: number | null;
  /** Fiyatın likidasyon fiyatına olan mesafesi (0–1). Borç yoksa 1. */
  priceBuffer: number;
  /** LTV ile likidasyon eşiği arasındaki fark (0–1) */
  thresholdBuffer: number;
  riskLevel: RiskLevel;
};

export function getPortfolioMetrics(portfolio: Portfolio): PortfolioMetrics {
  const collateralUsd = calculateCollateralValue({
    collateralAmount: portfolio.collateral.amount,
    priceUsd: portfolio.collateral.priceUsd,
  });
  const debtUsd = portfolio.debt.amountUsd;

  // Engine fonksiyonları borç ve eşik değerlerini de doğrular.
  const healthFactor = calculateHealthFactor({
    collateralUsd,
    debtUsd,
    liquidationThreshold: portfolio.liquidationThreshold,
  });

  const liquidationPrice = calculateLiquidationPrice({
    debtUsd,
    liquidationThreshold: portfolio.liquidationThreshold,
    collateralAmount: portfolio.collateral.amount,
  });

  // Teminat yoksa ve borç varsa LTV %100 kabul edilir; Infinity üretilmez.
  const ltv =
    collateralUsd > 0
      ? debtUsd / collateralUsd
      : debtUsd > 0
        ? 1
        : 0;

  let priceBuffer = 0;

  if (liquidationPrice === null) {
    priceBuffer = debtUsd === 0 ? 1 : 0;
  } else if (portfolio.collateral.priceUsd > 0) {
    priceBuffer = Math.max(
      0,
      1 - liquidationPrice / portfolio.collateral.priceUsd,
    );
  }

  const thresholdBuffer = Math.max(
    0,
    portfolio.liquidationThreshold - ltv,
  );

  return {
    collateralUsd,
    debtUsd,
    ltv,
    healthFactor,
    liquidationPrice,
    priceBuffer,
    thresholdBuffer,
    riskLevel: getRiskLevel(healthFactor),
  };
}
