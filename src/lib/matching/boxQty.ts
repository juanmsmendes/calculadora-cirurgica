/**
 * Detecta quantidade de unidades em caixa a partir do nome CSV.
 * Exemplos: "cx c/5", "10 amp", "25 frascos", "pct c/ 100"
 */
export function extractBoxQty(csvName: string): number {
  const n = csvName.toLowerCase();

  // "cx c/5", "cx c/ 5", "caixa com 5"
  const cxMatch = n.match(/(?:cx|caixa)\s*(?:c\/|com)\s*(\d+)/);
  if (cxMatch) return parseInt(cxMatch[1], 10);

  // "pct c/10", "pacote com 10"
  const pctMatch = n.match(/(?:pct|pacote)\s*(?:c\/|com)\s*(\d+)/);
  if (pctMatch) return parseInt(pctMatch[1], 10);

  // "10 amp", "25 frascos", "100 un"
  const qtyMatch = n.match(/(\d+)\s*(?:amp(?:ola)?s?|frasco s?|unid(?:ade)?s?|un\b|comp(?:rimido)?s?|env(?:elope)?s?|pares?)/);
  if (qtyMatch) return parseInt(qtyMatch[1], 10);

  // "c/ 10 ampolas"
  const cMatch = n.match(/c\/\s*(\d+)\s*(?:amp|frasco|unid|un\b)/);
  if (cMatch) return parseInt(cMatch[1], 10);

  return 1;
}

/**
 * Retorna preço por unidade individual.
 * Divide preço total pela quantidade de itens na caixa.
 */
export function unitPriceFromCsv(csvName: string, totalPrice: number): number {
  const qty = extractBoxQty(csvName);
  return qty > 1 ? totalPrice / qty : totalPrice;
}
