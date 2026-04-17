import { norm, tokenize } from "../utils";
import { SYNONYM_GROUPS, findSynonymGroup } from "./synonyms";
import { unitPriceFromCsv } from "./boxQty";
import type { CsvRow, MatchResult } from "../state/types";

/**
 * Extrai o princípio ativo principal do nome da droga.
 * Primeiro token com ≥4 caracteres.
 */
function extractActiveIngredient(drugName: string): string | null {
  const tokens = tokenize(drugName);
  return tokens.find((t) => t.length >= 4) ?? null;
}

/**
 * Match restritivo para drogas — exclusivamente por princípio ativo.
 * SEM fallback por Dice/overlap (evita absurdos como Adalat ↔ Propofol).
 */
export function matchDrug(
  drugName: string,
  csvRows: CsvRow[]
): MatchResult | null {
  const active = extractActiveIngredient(drugName);
  if (!active) return null;

  const drugGroupIdx = findSynonymGroup(active);

  let bestIndex = -1;
  let bestScore = 0;

  for (let i = 0; i < csvRows.length; i++) {
    const csvNorm = norm(csvRows[i].name);
    const csvTokens = tokenize(csvRows[i].name);

    // 1. Token exato do princípio ativo presente no nome do CSV
    if (csvTokens.some((t) => t === active)) {
      const score = 90;
      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
      continue;
    }

    // 2. CSV contém o princípio ativo como substring
    if (csvNorm.includes(active)) {
      const score = 80;
      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
      continue;
    }

    // 3. Sinônimos — CSV pertence ao mesmo grupo que o princípio ativo
    if (drugGroupIdx >= 0) {
      const group = SYNONYM_GROUPS[drugGroupIdx];
      for (const synonym of group) {
        const synNorm = norm(synonym);
        const synTokens = tokenize(synonym);
        // Token do sinônimo deve aparecer como token inteiro no CSV
        const hasFullToken = synTokens.some(
          (st) => st.length >= 4 && csvTokens.some((ct) => ct === st)
        );
        if (hasFullToken || csvNorm.includes(synNorm)) {
          const score = 70;
          if (score > bestScore) {
            bestScore = score;
            bestIndex = i;
          }
          break;
        }
      }
    }
  }

  if (bestIndex < 0) return null;

  return {
    csvIndex: bestIndex,
    csvName: csvRows[bestIndex].name,
    unitPrice: unitPriceFromCsv(csvRows[bestIndex].name, csvRows[bestIndex].price),
    score: bestScore,
    source: bestScore >= 80 ? "auto" : "approx",
  };
}

/** Batch match para drogas */
export function matchAllDrugs(
  drugs: { name: string }[],
  csvRows: CsvRow[]
): (MatchResult | null)[] {
  return drugs.map((d) => matchDrug(d.name, csvRows));
}
