import { NextResponse } from "next/server";

import {
  generateRiskAnalysis,
  GeminiRequestError,
} from "@/lib/ai/gemini";
import { buildAiRiskPrompt } from "@/lib/ai/prompt";
import {
  aiRiskSnapshotSchema,
  type AiInsightsResponse,
} from "@/lib/ai/schema";

// Server-only route: the Google AI key is read from the environment and
// never sent to the browser. With Cache Components enabled, route segment
// config (`runtime`/`dynamic`) is not allowed; a POST handler that reads
// the request body is dynamic by nature.
//
// Static deployments (GitHub Pages) use the browser caller in
// `components/ai/ai-workspace.tsx` instead; this route serves local and
// Node/Vercel deployments where no public key is configured.

const DEFAULT_MODEL = "gemini-2.5-flash";

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Geçersiz analiz isteği gönderildi.", 400);
  }

  const snapshot = aiRiskSnapshotSchema.safeParse(body);
  if (!snapshot.success) {
    return jsonError(
      "Analiz verileri eksik veya geçersiz. Sayfayı yenileyip tekrar deneyin.",
      400,
    );
  }

  const apiKey =
    process.env.GOOGLE_AI_API_KEY ??
    process.env.GEMINI_API_KEY ??
    process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return jsonError(
      "AI servisi yapılandırılmadı. Sunucuda GOOGLE_AI_API_KEY tanımlı olmalıdır (.env.local).",
      503,
    );
  }

  const model = process.env.GOOGLE_AI_MODEL || DEFAULT_MODEL;

  try {
    const { analysis, model: usedModel } = await generateRiskAnalysis({
      apiKey,
      model,
      promptText: buildAiRiskPrompt(snapshot.data),
    });

    const response: AiInsightsResponse = {
      analysis,
      model: usedModel,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof GeminiRequestError) {
      // Never forward upstream details (or the key) to the client.
      console.error("[ai-insights] upstream failed with status", error.status);

      if (error.status === 503) {
        return jsonError(
          "AI modeli şu an yoğun. Bir süre sonra tekrar deneyin.",
          503,
        );
      }
      if (error.status === 429) {
        return jsonError(
          "AI istek limiti doldu. Bir süre sonra tekrar deneyin.",
          429,
        );
      }
      if (error.status === 504) {
        return jsonError(
          "AI servisine zamanında ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.",
          504,
        );
      }
      if (
        error.status === 400 ||
        error.status === 401 ||
        error.status === 403
      ) {
        return jsonError(
          "AI servisine bağlanılamadı. API anahtarının geçerli olduğunu kontrol edin.",
          502,
        );
      }
      return jsonError("AI analizi şu anda üretilemiyor. Tekrar deneyin.", 502);
    }

    console.error("[ai-insights] unexpected error");
    return jsonError("AI analizi şu anda üretilemiyor. Tekrar deneyin.", 502);
  }
}
