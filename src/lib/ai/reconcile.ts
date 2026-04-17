import type { MatchResult } from "../state/types";

interface ReconcileItem {
  name: string;
  currentMatch?: MatchResult | null;
}

interface ReconcileResult {
  /** Índice do item → novo match ou null (rejeição) */
  updates: Map<number, MatchResult | null>;
}

/**
 * Conciliação IA — Camada 2.
 * Envia pendentes + matches existentes pro Claude.
 * Claude faz dupla função: concilia pendentes + valida matches existentes.
 */
export async function aiReconcile(
  items: ReconcileItem[],
  csvNames: string[],
  csvPrices: number[],
  apiKey: string
): Promise<ReconcileResult> {
  const pending = items
    .map((it, i) => ({ idx: i, ...it }))
    .filter((it) => !it.currentMatch);

  const matched = items
    .map((it, i) => ({ idx: i, ...it }))
    .filter((it) => it.currentMatch);

  const systemPrompt = `Você é um farmacêutico hospitalar especializado em conciliação de materiais e medicamentos cirúrgicos.

Receba uma lista de itens do procedimento e uma lista de itens disponíveis no CSV do fornecedor.

TAREFA DUPLA:
1. Para itens PENDENTES (sem match): encontre o melhor correspondente no CSV, se houver. Use julgamento farmacêutico.
2. Para itens COM MATCH: valide se o match faz sentido. Se for absurdo (ex: "Gaze" ↔ "Adalat"), REJEITE.

Retorne APENAS um JSON válido (sem markdown):
{
  "actions": [
    {"itemIndex": 0, "action": "match", "csvIndex": 5, "confidence": "high"},
    {"itemIndex": 3, "action": "reject"},
    {"itemIndex": 7, "action": "keep"}
  ]
}

Regras:
- "match": concilia pendente com CSV (forneça csvIndex)
- "reject": desfaz match existente (volta pra pendente)
- "keep": mantém match existente (está correto)
- confidence: "high" | "medium" | "low"
- Só concilie se tiver certeza razoável
- NUNCA concilie medicamentos de classes completamente diferentes`;

  const userMessage = `ITENS DO PROCEDIMENTO:
${items.map((it, i) => `[${i}] "${it.name}" → ${it.currentMatch ? `match: "${it.currentMatch.csvName}"` : "PENDENTE"}`).join("\n")}

CSV DO FORNECEDOR:
${csvNames.map((n, i) => `[${i}] "${n}" — R$${csvPrices[i].toFixed(2)}`).join("\n")}`;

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

  if (!response.ok) throw new Error(`Erro na conciliação IA: ${response.status}`);

  const data = await response.json();
  const text = data.content?.[0]?.text ?? "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Resposta da IA não contém JSON válido");

  const parsed = JSON.parse(jsonMatch[0]);
  const updates = new Map<number, MatchResult | null>();

  for (const action of parsed.actions ?? []) {
    const idx = action.itemIndex;
    if (idx < 0 || idx >= items.length) continue;

    if (action.action === "reject") {
      updates.set(idx, null);
    } else if (action.action === "match" && typeof action.csvIndex === "number") {
      const ci = action.csvIndex;
      if (ci >= 0 && ci < csvNames.length) {
        updates.set(idx, {
          csvIndex: ci,
          csvName: csvNames[ci],
          unitPrice: csvPrices[ci],
          score: action.confidence === "high" ? 80 : action.confidence === "medium" ? 60 : 40,
          source: "ai",
        });
      }
    }
    // "keep" → no update needed
  }

  // Add pending items that were not addressed
  void pending;
  void matched;

  return { updates };
}
