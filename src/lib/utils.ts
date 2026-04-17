/** Formata valor como moeda brasileira */
export function fmt(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Formata percentual */
export function pct(v: number): string {
  return `${(v * 100).toFixed(1)}%`;
}

/** Normaliza string p/ comparação: lowercase, sem acentos, sem pontuação extra */
export function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s/.,-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Tokeniza string normalizada */
export function tokenize(s: string): string[] {
  return norm(s).split(/[\s/,.-]+/).filter(Boolean);
}

/** Dice coefficient entre dois conjuntos de tokens */
export function diceCoeff(a: string, b: string): number {
  const tA = new Set(tokenize(a));
  const tB = new Set(tokenize(b));
  if (tA.size === 0 && tB.size === 0) return 1;
  if (tA.size === 0 || tB.size === 0) return 0;
  let inter = 0;
  for (const t of tA) if (tB.has(t)) inter++;
  return (2 * inter) / (tA.size + tB.size);
}

/** Token overlap ratio (intersecção / menor conjunto) */
export function tokenOverlap(a: string, b: string): number {
  const tA = new Set(tokenize(a));
  const tB = new Set(tokenize(b));
  if (tA.size === 0 || tB.size === 0) return 0;
  let inter = 0;
  for (const t of tA) if (tB.has(t)) inter++;
  return inter / Math.min(tA.size, tB.size);
}

/** Extrai números de uma string (p/ spec match) */
export function extractNumbers(s: string): string[] {
  return (s.match(/\d+([.,/]\d+)?/g) || []).map((n) => n.replace(",", "."));
}

/** Gera id simples */
let _counter = 0;
export function uid(): string {
  return `${Date.now()}_${++_counter}`;
}
