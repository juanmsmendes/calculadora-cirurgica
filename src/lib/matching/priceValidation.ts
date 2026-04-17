import { norm } from "../utils";

/** Ranges máximos de preço por categoria de insumo (R$ unitário) */
const PRICE_RANGES: [RegExp, number][] = [
  [/jelco|abocath|cateter.*periferico/, 6],
  [/scalp|butterfly/, 3],
  [/seringa/, 3],
  [/agulha/, 1],
  [/equipo/, 8],
  [/torneirinha/, 5],
  [/extensao/, 5],
  [/gaze|compressa/, 5],
  [/micropore|fita/, 8],
  [/luva.*esteril/, 8],
  [/luva.*procedimento/, 2],
  [/eletrodo/, 2],
  [/sonda.*aspiracao/, 4],
  [/filtro.*hme/, 15],
  [/circuito.*descartavel/, 25],
  [/mascara.*facial/, 10],
  [/guedel|canula.*orofaringea/, 8],
  [/tubo.*endotraqueal|tubo.*orotraqueal/, 25],
  [/sensor.*spo2/, 20],
  [/manguito/, 20],
];

const COMMON_BOX_DIVIDERS = [100, 50, 25, 20, 10, 5];

/**
 * Valida se o preço unitário de um insumo está dentro do range aceitável.
 * Se estiver acima de 3× o máximo, tenta dividir por divisores comuns.
 * Retorna o preço corrigido ou null se inválido.
 */
export function validatePrice(itemName: string, unitPrice: number): number | null {
  const n = norm(itemName);

  let maxPrice = Infinity;
  for (const [rx, max] of PRICE_RANGES) {
    if (rx.test(n)) {
      maxPrice = max;
      break;
    }
  }

  // Sem range definido → aceita
  if (maxPrice === Infinity) return unitPrice;

  // Dentro do range → ok
  if (unitPrice <= maxPrice) return unitPrice;

  // Até 3× → aceita (pode ser marca premium)
  if (unitPrice <= maxPrice * 3) return unitPrice;

  // Acima de 3×: tenta dividir por divisores comuns de caixa
  for (const div of COMMON_BOX_DIVIDERS) {
    const divided = unitPrice / div;
    if (divided <= maxPrice * 1.5 && divided > 0) {
      return divided;
    }
  }

  // Nenhuma divisão encaixou → rejeita
  return null;
}
