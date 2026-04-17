/**
 * Busca web de preços — fallback quando CSV não tem match.
 * Para dev/uso pessoal, usa Claude para estimar preço.
 */
export async function webSearchPrice(
  itemName: string,
  apiKey: string
): Promise<{ price: number; source: string } | null> {
  try {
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
        max_tokens: 256,
        system: `Você é um especialista em precificação hospitalar no Brasil. Estime o preço unitário em R$ do item solicitado. Retorne APENAS JSON: {"price": número, "source": "estimativa IA"}. Sem markdown.`,
        messages: [{ role: "user", content: `Preço unitário de: ${itemName}` }],
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    const text = data.content?.[0]?.text ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      price: Number(parsed.price) || 0,
      source: String(parsed.source || "estimativa IA"),
    };
  } catch {
    return null;
  }
}
