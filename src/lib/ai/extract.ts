import type { AnesthesiaType, TeamMember, Material } from "../state/types";
import { uid } from "../utils";

interface ExtractionResult {
  procedureName: string;
  durationH: number;
  anesthesiaType: AnesthesiaType;
  team: TeamMember[];
  materials: Material[];
}

/**
 * Extrai informações do procedimento via Claude Sonnet.
 * Chamada client-side (dev/uso pessoal).
 */
export async function extractFromNarrative(
  narrative: string,
  apiKey: string
): Promise<ExtractionResult> {
  const systemPrompt = `Você é um assistente de centro cirúrgico. Extraia as informações do procedimento descrito e retorne APENAS um JSON válido, sem markdown, sem comentários, no seguinte formato:
{
  "procedureName": "nome do procedimento",
  "durationH": número em horas (ex: 2.5),
  "anesthesiaType": "geral" | "raqui" | "sedacao",
  "team": [{"role": "cargo", "qty": número, "hourlyRate": valor_hora_estimado}],
  "materials": [{"name": "nome do material", "qty": número, "unitPrice": preço_estimado}]
}

Regras:
- NÃO inclua tecnologias/equipamentos da sala (são pré-carregados)
- NÃO inclua materiais de anestesia (são gerados automaticamente pelo kit)
- Inclua APENAS materiais cirúrgicos específicos do procedimento (fios, implantes, próteses, etc)
- Estime hourlyRate baseado em valores brasileiros (cirurgião ~R$300/h, anestesista ~R$250/h, instrumentador ~R$80/h, circulante ~R$50/h)
- Estime preços de materiais cirúrgicos em R$
- Se não souber a duração, estime baseado no tipo de procedimento
- Se o tipo de anestesia não for mencionado, infira pelo tipo de procedimento`;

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
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: "user", content: narrative }],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Erro na API Anthropic: ${response.status} — ${err}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text ?? "";

  // Extrai JSON do texto (pode vir com markdown wrapping)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Resposta da IA não contém JSON válido");

  const parsed = JSON.parse(jsonMatch[0]);

  return {
    procedureName: parsed.procedureName ?? "Procedimento",
    durationH: parsed.durationH ?? 2,
    anesthesiaType: parsed.anesthesiaType ?? "geral",
    team: (parsed.team ?? []).map((t: Record<string, unknown>) => ({
      id: uid(),
      role: String(t.role ?? ""),
      qty: Number(t.qty ?? 1),
      hourlyRate: Number(t.hourlyRate ?? 100),
    })),
    materials: (parsed.materials ?? []).map((m: Record<string, unknown>) => ({
      id: uid(),
      name: String(m.name ?? ""),
      qty: Number(m.qty ?? 1),
      unitPrice: Number(m.unitPrice ?? 0),
    })),
  };
}
