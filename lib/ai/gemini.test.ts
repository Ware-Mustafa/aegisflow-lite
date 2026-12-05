import { afterEach, describe, expect, it, vi } from "vitest";

import {
  generateRiskAnalysis,
  GeminiRequestError,
} from "@/lib/ai/gemini";

const VALID_ANALYSIS = {
  headline: "Risk yüksek",
  summary: "Özet metni.",
  riskDrivers: ["Fiyat tamponu daraldı."],
  strategyVerdicts: [
    {
      strategy: "debt-repayment",
      label: "Borç Geri Ödeme",
      verdict: "Önerilen",
      reason: "En düşük maliyetli uygun seçenek.",
    },
  ],
  recommendations: ["Bütçeyi koruyun."],
  watchouts: ["Fiyatı izleyin."],
};

function geminiResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function okBody(): unknown {
  return {
    candidates: [
      {
        content: {
          parts: [{ text: JSON.stringify(VALID_ANALYSIS) }],
        },
      },
    ],
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("generateRiskAnalysis", () => {
  it("retries on 503 and succeeds with the primary model", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(geminiResponse({ error: "overloaded" }, 503))
      .mockResolvedValueOnce(geminiResponse(okBody(), 200));
    vi.stubGlobal("fetch", fetchMock);

    const result = await generateRiskAnalysis({
      apiKey: "test-key",
      model: "gemini-2.5-flash",
      promptText: "prompt",
    });

    expect(result.model).toBe("gemini-2.5-flash");
    expect(result.analysis.headline).toBe("Risk yüksek");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("falls back to the latest flash model after repeated 503s", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(geminiResponse({}, 503))
      .mockResolvedValueOnce(geminiResponse({}, 503))
      .mockResolvedValueOnce(geminiResponse({}, 503))
      .mockResolvedValueOnce(geminiResponse(okBody(), 200));
    vi.stubGlobal("fetch", fetchMock);

    const result = await generateRiskAnalysis({
      apiKey: "test-key",
      model: "gemini-2.5-flash",
      promptText: "prompt",
    });

    expect(result.model).toBe("gemini-flash-latest");
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("throws a typed error for invalid keys (401)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(geminiResponse({ error: "bad key" }, 401)),
    );

    await expect(
      generateRiskAnalysis({
        apiKey: "bad",
        model: "gemini-2.5-flash",
        promptText: "prompt",
      }),
    ).rejects.toMatchObject({ status: 401 });
    await expect(
      generateRiskAnalysis({
        apiKey: "bad",
        model: "gemini-2.5-flash",
        promptText: "prompt",
      }),
    ).rejects.toBeInstanceOf(GeminiRequestError);
  });

  it("throws 502 when the model does not return the expected JSON shape", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        geminiResponse({
          candidates: [
            { content: { parts: [{ text: "not json at all" }] } },
          ],
        }),
      ),
    );

    await expect(
      generateRiskAnalysis({
        apiKey: "test-key",
        model: "gemini-2.5-flash",
        promptText: "prompt",
      }),
    ).rejects.toMatchObject({ status: 502 });
  });
});
