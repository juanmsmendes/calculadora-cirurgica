import type { CsvRow } from "../state/types";

/**
 * Envia PDF para o Claude Vision extrair tabela de preços.
 * O Claude lê o documento inteiro, identifica TODOS os itens,
 * e retorna lista padronizada com preço por unidade.
 */
export async function parsePdfFile(file: File, apiKey: string): Promise<CsvRow[]> {
  const buffer = await file.arrayBuffer();
  const base64 = btoa(
    new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), "")
  );

  const systemPrompt = `Você é um especialista em leitura de tabelas de preços de fornecedores hospitalares brasileiros.

Analise o documento PDF e extraia ABSOLUTAMENTE TODOS os itens listados com seus preços.

CATEGORIAS QUE DEVEM SER INCLUÍDAS (não ignore nenhuma):
- MEDICAMENTOS: anestésicos, analgésicos, anti-inflamatórios, antieméticos, vasopressores, antibióticos
- INSUMOS DESCARTÁVEIS: seringas, agulhas, jelcos, scalps, equipos, torneirinhas, extensões
- FLUIDOS E SOLUÇÕES: soro fisiológico, ringer, água destilada, soluções antissépticas
- VIA AÉREA: tubos, máscaras, guedel, filtros, circuitos
- MATERIAIS DE APOIO: sacos de lixo, hamper, campos cirúrgicos, aventais, toucas, máscaras, propés, óculos, coletores perfurocortante, escovas degermantes
- CURATIVOS E FIXAÇÃO: micropore, esparadrapo, ataduras, curativos, gazes, compressas
- LUVAS: estéreis e de procedimento
- FIOS DE SUTURA: todos os tipos e calibres
- MONITORIZAÇÃO: eletrodos, sensores, manguitos
- QUALQUER OUTRO ITEM que apareça na tabela de preços

REGRAS DE PREÇO:
1. PREÇO POR UNIDADE INDIVIDUAL (frasco, ampola, peça)
2. Se o PDF mostra preço de CAIXA + quantidade, DIVIDA: preço_unit = preço_cx ÷ qtd_cx
3. Se o preço é por mL/mg, CONVERTA para preço por frasco: preço_frasco = preço_mL × volume_frasco
4. Indique no campo "notes" a apresentação original ("cx c/ 100", "frasco 20mL", etc)
5. Se houver mais de uma apresentação do mesmo item, inclua TODAS

FORMATO DE NOME:
- Medicamentos: "Princípio ativo concentração apresentação volume"
  Ex: "Propofol 10mg/mL frasco 20mL"
- Insumos: "Nome especificação calibre/tamanho"
  Ex: "Jelco 18G", "Seringa 10mL", "Saco lixo infectante 30L"

Retorne APENAS JSON válido (sem markdown, sem \`\`\`, sem comentários):
{
  "items": [
    {"name": "Nome padronizado", "price": 0.00, "unit": "frasco|ampola|unidade|par|pacote|rolo", "notes": "apresentação original"}
  ]
}

É CRÍTICO que você extraia TODOS os itens do documento, sem pular nenhum.`;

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
      max_tokens: 16384,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: base64,
              },
            },
            {
              type: "text",
              text: "Extraia TODOS os itens e preços deste documento, sem exceção. Inclua medicamentos, insumos, materiais de apoio (sacos de lixo, aventais, toucas, etc), curativos, fios, tudo. Padronize preços para UNIDADE INDIVIDUAL.",
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Erro ao processar PDF: ${response.status} — ${err}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text ?? "";

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("IA não retornou JSON válido do PDF");

  const parsed = JSON.parse(jsonMatch[0]);

  return (parsed.items ?? []).map((item: Record<string, unknown>) => ({
    name: String(item.name ?? ""),
    price: Number(item.price ?? 0),
    raw: {
      name: String(item.name ?? ""),
      price: String(item.price ?? "0"),
      unit: String(item.unit ?? "unidade"),
      notes: String(item.notes ?? ""),
    },
  }));
}
