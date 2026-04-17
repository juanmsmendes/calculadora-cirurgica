interface ReviewPair {
  itemName: string;
  csvName: string;
}

export interface ReviewResult {
  pair: ReviewPair;
  verdict: "ok" | "duvidoso" | "errado";
  reason: string;
}

/**
 * Revisão manual com IA — Camada 3.
 * Envia TODOS os pares pro Claude como farmacêutico revisor.
 */
export async function aiReview(
  pairs: ReviewPair[],
  apiKey: string
): Promise<ReviewResult[]> {
  if (pairs.length === 0) return [];

  const systemPrompt = `Você é um farmacêutico revisor hospitalar. Revise cada par item↔CSV e classifique:
- ✅ "ok": match correto e seguro
- ⚠️ "duvidoso": pode estar certo mas merece atenção
- ❌ "errado": match absurdo ou perigoso

Retorne APENAS um JSON válido (sem markdown):
{
  "reviews": [
    {"index": 0, "verdict": "ok", "reason": "mesmo princípio ativo"},
    {"index": 1, "verdict": "errado", "reason": "classes diferentes: analgésico ↔ anti-hipertensivo"}
  ]
}`;

  const userMessage = pairs
    .map((p, i) => `[${i}] "${p.itemName}" ↔ "${p.csvName}"`)
    .join("\n");

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });

  if (!response.ok) throw new Error(`Erro na revisão IA: ${response.status}`);

  const data = await response.json();
  const text = data.content?.[0]?.text ?? "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Resposta da IA não contém JSON válido");

  const parsed = JSON.parse(jsonMatch[0]);

  return (parsed.reviews ?? []).map((r: Record<string, unknown>) => ({
    pair: pairs[Number(r.index)] ?? { itemName: "", csvName: "" },
    verdict: r.verdict as "ok" | "duvidoso" | "errado",
    reason: String(r.reason ?? ""),
  }));
}
