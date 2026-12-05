import type { AiRiskSnapshot } from "@/lib/ai/schema";

function formatNumber(value: number | null): string {
  return value === null ? "yok (borçsuz)" : String(value);
}

/**
 * Builds the Gemini prompt from an engine-produced snapshot.
 * Pure and unit-tested: the model is instructed to only interpret the
 * given numbers and never invent or recompute financial values.
 */
export function buildAiRiskPrompt(snapshot: AiRiskSnapshot): string {
  const { current, scenario, optimizer } = snapshot;

  const alternativesText = optimizer.alternatives
    .map(
      (item) =>
        `- ${item.label} (${item.strategy}): uygulanabilir=${item.feasible}, ` +
        `toplam maliyet=$${item.totalCostUsd.toFixed(2)}, yeni HF=${formatNumber(item.newHealthFactor)}, ` +
        `hedefe ulaştı=${item.targetReached}, bütçe içinde=${item.withinBudget}. Gerekçe: ${item.rationale}`,
    )
    .join("\n");

  return [
    "Sen bir DeFi risk analistisin. Aşağıdaki sayılar bir risk hesaplama motorundan (engine) geldi.",
    "Görev ve kurallar:",
    "1. Yeni sayı UYDURMA ve finansal hesap YAPMA; sadece verilen sayıları yorumla.",
    "2. Yanıtı Türkçe yaz, kısa ve net ol.",
    "3. Yatırım tavsiyesi verme; yalnızca risk yorumu ve senaryo değerlendirmesi yap.",
    "4. Yanıtı yalnızca geçerli bir JSON nesnesi olarak ver (kod bloğu veya açıklama ekleme).",
    "",
    `JSON biçimi: { "headline": string, "summary": string, "riskDrivers": string[], "strategyVerdicts": [{"strategy": string, "label": string, "verdict": string, "reason": string}], "recommendations": string[], "watchouts": string[] }`,
    "",
    "Motor verileri:",
    `- Mevcut durum: teminat $${current.collateralUsd.toFixed(2)}, borç $${current.debtUsd.toFixed(2)}, HF=${formatNumber(current.healthFactor)}, likidasyon fiyatı=${formatNumber(current.liquidationPrice)}, LTV=${current.ltv.toFixed(4)}, fiyat tamponu=${current.priceBuffer.toFixed(4)}, risk seviyesi=${current.riskLevel}.`,
    `- Senaryo: ETH fiyatı $${scenario.ethPriceUsd.toFixed(2)} (düşüş %${scenario.dropPercent}), teminat $${scenario.collateralUsd.toFixed(2)}, HF=${formatNumber(scenario.healthFactor)}, likidasyon fiyatı=${formatNumber(scenario.liquidationPrice)}, LTV=${scenario.ltv.toFixed(4)}, fiyat tamponu=${scenario.priceBuffer.toFixed(4)}, risk seviyesi=${scenario.riskLevel}.`,
    `- Optimizer: hedef HF=${optimizer.targetHealthFactor}, seçilen strateji=${optimizer.selectedLabel ?? "yok"} (${optimizer.selectedStrategy}), toplam maliyet=${formatNumber(optimizer.totalCostUsd)}, bütçe içinde=${optimizer.withinBudget}, hedefe ulaştı=${optimizer.targetReached}. Seçim gerekçesi: ${optimizer.rationale}`,
    "Alternatif stratejiler:",
    alternativesText || "- (alternatif yok)",
    "",
    "strategyVerdicts içinde her alternatifi ayrı değerlendir: verdict kısa bir hüküm (ör. 'Önerilen', 'Bütçe dışı', 'Uygulanamaz'), reason ise tek cümlelik açıklama olsun. Verilen strateji anahtarlarını (strategy) aynen kullan.",
  ].join("\n");
}
