"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  calculateCollateralValue,
  calculateHealthFactor,
} from "@/lib/engine/health-factor";
import { formatHf, formatUsd, formatUsdCompact } from "@/lib/format";

type HealthFactorChartProps = {
  collateralAmount: number;
  debtUsd: number;
  liquidationThreshold: number;
  currentPriceUsd: number;
  scenarioPriceUsd: number;
  currentHealthFactor: number | null;
  scenarioHealthFactor: number | null;
};

type ChartPoint = {
  priceUsd: number;
  healthFactor: number | null;
};

export function HealthFactorChart({
  collateralAmount,
  debtUsd,
  liquidationThreshold,
  currentPriceUsd,
  scenarioPriceUsd,
  currentHealthFactor,
  scenarioHealthFactor,
}: HealthFactorChartProps) {
  const data = useMemo<ChartPoint[]>(() => {
    const minPrice = currentPriceUsd * 0.4;
    const maxPrice = currentPriceUsd * 1.1;
    const steps = 36;

    const prices = Array.from(
      { length: steps + 1 },
      (_, index) => minPrice + ((maxPrice - minPrice) * index) / steps,
    );

    const uniquePrices = Array.from(
      new Set([...prices, currentPriceUsd, scenarioPriceUsd]),
    ).sort((a, b) => a - b);

    return uniquePrices.map((priceUsd) => {
      const collateralUsd = calculateCollateralValue({
        collateralAmount,
        priceUsd,
      });

      return {
        priceUsd,
        healthFactor: calculateHealthFactor({
          collateralUsd,
          debtUsd,
          liquidationThreshold,
        }),
      };
    });
  }, [
    collateralAmount,
    currentPriceUsd,
    debtUsd,
    liquidationThreshold,
    scenarioPriceUsd,
  ]);

  const maxHealthFactor = useMemo(() => {
    const values = data
      .map((point) => point.healthFactor)
      .filter((value): value is number => value !== null);

    return Math.max(2.2, ...values);
  }, [data]);

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 18, right: 12, bottom: 0, left: -16 }}
        >
          <defs>
            <linearGradient id="healthFactorFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="rgba(148, 163, 184, 0.12)"
            strokeDasharray="4 6"
            vertical={false}
          />
          <XAxis
            dataKey="priceUsd"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(value: number) => formatUsdCompact(value)}
            tick={{ fill: "#8da2c4", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={28}
          />
          <YAxis
            domain={[0, Math.ceil(maxHealthFactor * 10) / 10]}
            tickFormatter={(value: number) => value.toFixed(1)}
            tick={{ fill: "#8da2c4", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={42}
          />
          <Tooltip
            formatter={(value) => [formatHf(Number(value)), "Health Factor"]}
            labelFormatter={(value) => `ETH ${formatUsd(Number(value))}`}
            contentStyle={{
              backgroundColor: "#0d1830",
              border: "1px solid rgba(148, 163, 184, 0.18)",
              borderRadius: 12,
              fontSize: 12,
            }}
            labelStyle={{ color: "#8da2c4" }}
            itemStyle={{ color: "#e8eefb" }}
          />

          <ReferenceLine
            y={1}
            stroke="#ef4444"
            strokeDasharray="5 5"
            label={{
              value: "Likidasyon · HF 1.00",
              position: "insideBottomLeft",
              fill: "#fca5a5",
              fontSize: 10,
            }}
          />
          <ReferenceLine
            x={currentPriceUsd}
            stroke="rgba(232, 238, 251, 0.5)"
            strokeDasharray="3 5"
            label={{
              value: "Güncel",
              position: "insideTopLeft",
              fill: "#8da2c4",
              fontSize: 10,
            }}
          />
          <ReferenceLine
            x={scenarioPriceUsd}
            stroke="#f97316"
            strokeDasharray="3 5"
            label={{
              value: "Senaryo",
              position: "insideTopRight",
              fill: "#fdba74",
              fontSize: 10,
            }}
          />

          {currentHealthFactor !== null ? (
            <ReferenceDot
              x={currentPriceUsd}
              y={currentHealthFactor}
              r={4}
              fill="#e8eefb"
              stroke="#3b82f6"
              strokeWidth={2}
            />
          ) : null}
          {scenarioHealthFactor !== null ? (
            <ReferenceDot
              x={scenarioPriceUsd}
              y={scenarioHealthFactor}
              r={5}
              fill="#f97316"
              stroke="#ffedd5"
              strokeWidth={2}
            />
          ) : null}

          <Area
            type="monotone"
            dataKey="healthFactor"
            stroke="#3b82f6"
            strokeWidth={2.25}
            fill="url(#healthFactorFill)"
            dot={false}
            activeDot={{ r: 4, fill: "#3b82f6", stroke: "#e8eefb" }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
