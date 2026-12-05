import {
  aiRiskAnalysisSchema,
  type AiRiskAnalysis,
} from "@/lib/ai/schema";

/**
 * Isomorphic Gemini caller used by both the server route
 * (`app/api/ai-insights`) and the browser workspace (static deployments
 * such as GitHub Pages, where no server route exists).
 *
 * Callers decide where the key comes from. This module never contains a
 * key itself and never logs it.
 */

export class GeminiRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "GeminiRequestError";
    this.status = status;
  }
}

export type GeminiAnalysisResult = {
  analysis: AiRiskAnalysis;
  model: string;
};

const REQUEST_TIMEOUT_MS = 30_000;
const FALLBACK_MODEL = "gemini-flash-latest";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseModelJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

async function callModel(
  candidate: string,
  apiKey: string,
  promptText: string,
): Promise<Response> {
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${candidate}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: "Yalnızca JSON döndür. Finansal hesap yapma, sayı uydurma; verilen motor verilerini yorumla.",
            },
          ],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: promptText }],
          },
        ],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 1400,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  );
}

export async function generateRiskAnalysis({
  apiKey,
  model,
  promptText,
}: {
  apiKey: string;
  model: string;
  promptText: string;
}): Promise<GeminiAnalysisResult> {
  const modelsToTry = [...new Set([model, FALLBACK_MODEL])];
  let upstream: Response | null = null;
  let usedModel = model;

  try {
    // 503 (model overloaded) is transient: retry, then try the fallback
    // flash model before giving up.
    for (const candidate of modelsToTry) {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        upstream = await callModel(candidate, apiKey, promptText);

        if (upstream.ok) {
          usedModel = candidate;
          break;
        }
        if (upstream.status !== 503 || attempt === 2) break;
        await sleep(700 * (attempt + 1));
      }

      if (upstream?.ok || upstream?.status !== 503) break;
    }
  } catch {
    throw new GeminiRequestError(504, "request failed or timed out");
  }

  if (!upstream?.ok) {
    throw new GeminiRequestError(
      upstream?.status ?? 502,
      "upstream request failed",
    );
  }

  const payload = (await upstream.json().catch(() => null)) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  } | null;

  const modelText =
    payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("") ?? "";

  let parsedJson: unknown;
  try {
    parsedJson = parseModelJson(modelText);
  } catch {
    throw new GeminiRequestError(502, "model response was not valid JSON");
  }

  const analysis = aiRiskAnalysisSchema.safeParse(parsedJson);
  if (!analysis.success) {
    throw new GeminiRequestError(502, "model response had unexpected shape");
  }

  return { analysis: analysis.data, model: usedModel };
}
