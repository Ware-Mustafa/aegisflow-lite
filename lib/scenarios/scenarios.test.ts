import { describe, expect, it } from "vitest";

import { parseOptimizerForm } from "@/lib/scenarios/optimizer-form-schema";
import {
  buildOptimizerShareUrl,
  buildSimulatorShareUrl,
  optimizerScenarioSearchParams,
  parseDropPercent,
  parseOptimizerScenarioParams,
  simulatorSearchParams,
  type OptimizerScenarioValues,
} from "@/lib/scenarios/url-state";

const DEFAULTS: OptimizerScenarioValues = {
  targetHealthFactor: "1.50",
  maxBudgetUsd: "6000",
  maxDebtRepaymentUsd: "22000",
  transactionCostUsd: "50",
};

describe("parseDropPercent", () => {
  it("falls back to the default for missing or invalid values", () => {
    expect(parseDropPercent(null)).toBe(20);
    expect(parseDropPercent(undefined)).toBe(20);
    expect(parseDropPercent("")).toBe(20);
    expect(parseDropPercent("abc")).toBe(20);
  });

  it("accepts comma decimals and rounds", () => {
    expect(parseDropPercent("40")).toBe(40);
    expect(parseDropPercent("12,6")).toBe(13);
  });

  it("clamps to the 0-60 range", () => {
    expect(parseDropPercent("-10")).toBe(0);
    expect(parseDropPercent("75")).toBe(60);
  });
});

describe("simulator URL state", () => {
  it("omits the parameter for the default scenario", () => {
    expect(
      simulatorSearchParams(20, { dropPercent: 20 }).toString(),
    ).toBe("");
    expect(
      simulatorSearchParams(40, { dropPercent: 20 }).toString(),
    ).toBe("drop=40");
  });

  it("always includes the parameter in share URLs", () => {
    expect(buildSimulatorShareUrl("https://demo.test", "/simulator", 20)).toBe(
      "https://demo.test/simulator?drop=20",
    );
  });
});

describe("optimizer URL state", () => {
  it("parses valid parameters and keeps defaults for the rest", () => {
    const params = new URLSearchParams("hf=2.00&budget=12000&maxDebt=0&tx=75");
    expect(parseOptimizerScenarioParams(params, DEFAULTS)).toEqual({
      targetHealthFactor: "2",
      maxBudgetUsd: "12000",
      maxDebtRepaymentUsd: "0",
      transactionCostUsd: "75",
    });
  });

  it("ignores invalid or negative parameters", () => {
    const params = new URLSearchParams("hf=abc&budget=-5&tx=1,5");
    const parsed = parseOptimizerScenarioParams(params, DEFAULTS);

    expect(parsed.targetHealthFactor).toBe(DEFAULTS.targetHealthFactor);
    expect(parsed.maxBudgetUsd).toBe(DEFAULTS.maxBudgetUsd);
    expect(parsed.transactionCostUsd).toBe("1.5");
  });

  it("round-trips through serialization", () => {
    const values: OptimizerScenarioValues = {
      targetHealthFactor: "1.75",
      maxBudgetUsd: "9000",
      maxDebtRepaymentUsd: "3000",
      transactionCostUsd: "25",
    };
    const params = optimizerScenarioSearchParams(values, DEFAULTS);
    expect(parseOptimizerScenarioParams(params, DEFAULTS)).toEqual(values);
  });

  it("omits defaults from the synced URL but keeps them in share URLs", () => {
    expect(
      optimizerScenarioSearchParams(DEFAULTS, DEFAULTS).toString(),
    ).toBe("");
    expect(
      buildOptimizerShareUrl("https://demo.test", "/optimizer", DEFAULTS),
    ).toBe(
      "https://demo.test/optimizer?hf=1.50&budget=6000&maxDebt=22000&tx=50",
    );
  });
});

describe("parseOptimizerForm", () => {
  it("parses comma decimals into numbers", () => {
    expect(
      parseOptimizerForm({
        targetHealthFactor: "1,75",
        maxBudgetUsd: "9000",
        transactionCostUsd: "25",
        maxDebtRepaymentUsd: "3000",
      }),
    ).toEqual({
      success: true,
      data: {
        targetHealthFactor: 1.75,
        maxBudgetUsd: 9000,
        transactionCostUsd: 25,
        maxDebtRepaymentUsd: 3000,
      },
    });
  });

  it("reports the first invalid field with the existing messages", () => {
    expect(
      parseOptimizerForm({
        targetHealthFactor: "abc",
        maxBudgetUsd: "9000",
        transactionCostUsd: "25",
        maxDebtRepaymentUsd: "3000",
      }),
    ).toEqual({
      success: false,
      error: "Hedef Health Factor geçerli bir sayı olmalıdır.",
    });

    expect(
      parseOptimizerForm({
        targetHealthFactor: "1.75",
        maxBudgetUsd: "9000",
        transactionCostUsd: "",
        maxDebtRepaymentUsd: "3000",
      }),
    ).toEqual({
      success: false,
      error: "İşlem maliyeti geçerli bir sayı olmalıdır.",
    });
  });
});
