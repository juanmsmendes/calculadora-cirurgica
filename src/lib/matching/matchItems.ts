import { norm, diceCoeff, tokenOverlap, extractNumbers } from "../utils";
import { areSynonyms } from "./synonyms";
import { isCompatible } from "./compatibility";
import { unitPriceFromCsv } from "./boxQty";
import { validatePrice } from "./priceValidation";
import type { CsvRow, MatchResult } from "../state/types";

interface MatchCandidate {
  index: number;
  score: number;
  unitPrice: number;
}

/**
 * Match textual para insumos e materiais cirúrgicos (NÃO drogas).
 * Camada 1 — 6 sub-camadas de prioridade.
 */
export function matchItem(
  itemName: string,
  csvRows: CsvRow[]
): MatchResult | null {
  const normItem = norm(itemName);
  let best: MatchCandidate | null = null;

  for (let i = 0; i < csvRows.length; i++) {
    const row = csvRows[i];
    const normCsv = norm(row.name);

    // Filtro de compatibilidade antes de qualquer score
    if (!isCompatible(itemName, row.name)) continue;

    let score = 0;

    // 1. Match exato (normalizado)
    if (normItem === normCsv) {
      score = 100;
    }
    // 2. Inclusão textual
    else if (normCsv.includes(normItem) || normItem.includes(normCsv)) {
      score = 85;
    }
    // 3. Sinônimos
    else if (areSynonyms(itemName, row.name)) {
      score = 75;
    } else {
      // 4. Spec match (números compartilhados bonus)
      const numsItem = extractNumbers(itemName);
      const numsCsv = extractNumbers(row.name);
      let specBonus = 0;
      if (numsItem.length > 0 && numsCsv.length > 0) {
        const shared = numsItem.filter((n) => numsCsv.includes(n));
        if (shared.length > 0) specBonus = 10 * shared.length;
      }

      // 5. Token overlap ≥ 45%
      const overlap = tokenOverlap(itemName, row.name);
      if (overlap >= 0.45) {
        score = 50 + specBonus + Math.round(overlap * 10);
      }
      // 6. Dice coefficient ≥ 35%
      else {
        const dice = diceCoeff(itemName, row.name);
        if (dice >= 0.35) {
          score = 35 + specBonus + Math.round(dice * 10);
        }
      }
    }

    if (score === 0) continue;

    const unitPrice = unitPriceFromCsv(row.name, row.price);

    // Validação de preço
    const validatedPrice = validatePrice(itemName, unitPrice);
    if (validatedPrice === null) continue;

    if (!best || score > best.score) {
      best = { index: i, score, unitPrice: validatedPrice };
    }
  }

  if (!best) return null;

  return {
    csvIndex: best.index,
    csvName: csvRows[best.index].name,
    unitPrice: best.unitPrice,
    score: best.score,
    source: best.score >= 85 ? "auto" : "approx",
  };
}

/** Batch match: match múltiplos itens contra o CSV */
export function matchAllItems(
  items: { name: string }[],
  csvRows: CsvRow[]
): (MatchResult | null)[] {
  return items.map((item) => matchItem(item.name, csvRows));
}
