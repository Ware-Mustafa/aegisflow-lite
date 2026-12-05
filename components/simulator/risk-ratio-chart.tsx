"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { PortfolioMetrics } from "@/lib/portfolio";

type RiskRatioChartProps = {
  currentMetrics: PortfolioMetrics;
  scenarioMetrics: PortfolioMetrics;
};

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value * 100));
}

export function RiskRatioChart({
  currentMetrics,
  scenarioMetrics,
}: RiskRatioChartProps) {
  const data = [
    {
      metric: "LTV",
      current: clampPercent(currentMetrics.ltv),
      scenario: clampPercent(scenarioMetrics.ltv),
    },
    {
      metric: "Fiyat Tamponu",
      current: clampPercent(currentMetrics.priceBuffer),
      scenario: clampPercent(scenarioMetrics.priceBuffer),
    },
  ];

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: -18 }}
          barGap={8}
        >
          <CartesianGrid
            stroke="rgba(148, 163, 184, 0.12)"
            strokeDasharray="4 6"
            vertical={false}
          />
          <XAxis
            dataKey="metric"
            tick={{ fill: "#8da2c4", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(value: number) => `${value}%`}
            tick={{ fill: "#8da2c4", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <Tooltip
            formatter={(value) => `${Number(value).toFixed(1)}%`}
            contentStyle={{
              backgroundColor: "#0d1830",
              border: "1px solid rgba(148, 163, 184, 0.18)",
              borderRadius: 12,
              fontSize: 12,
            }}
            labelStyle={{ color: "#8da2c4" }}
            itemStyle={{ color: "#e8eefb" }}
          />
          <Legend
            wrapperStyle={{ fontSize: 11, color: "#8da2c4" }}
            iconType="circle"
            iconSize={8}
          />
          <Bar
            dataKey="current"
            name="Güncel"
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
            maxBarSize={46}
          />
          <Bar
            dataKey="scenario"
            name="Senaryo"
            fill="#f97316"
            radius={[4, 4, 0, 0]}
            maxBarSize={46}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
