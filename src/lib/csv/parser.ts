import Papa from "papaparse";
import type { CsvRow } from "../state/types";

/**
 * Parseia um arquivo CSV e extrai rows com nome e preço.
 * Tenta detectar colunas automaticamente.
 */
export function parseCsvFile(file: File): Promise<CsvRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      encoding: "UTF-8",
      complete(results) {
        try {
          const rows = parseRows(results.data as Record<string, string>[]);
          resolve(rows);
        } catch (e) {
          reject(e);
        }
      },
      error(err: Error) {
        reject(err);
      },
    });
  });
}

/** Detecta coluna de nome e preço, e converte p/ CsvRow[] */
export function parseRows(data: Record<string, string>[]): CsvRow[] {
  if (data.length === 0) return [];

  const headers = Object.keys(data[0]);

  // Detecta coluna de nome
  const nameCol =
    headers.find((h) => /^(nome|descri|produto|item|material|medicamento)/i.test(h)) ??
    headers.find((h) => /name|description|product/i.test(h)) ??
    headers[0];

  // Detecta coluna de preço
  const priceCol =
    headers.find((h) => /^(preco|preço|valor|custo|price)/i.test(h)) ??
    headers.find((h) => /unit|total|vl|vlr/i.test(h)) ??
    headers[1];

  if (!nameCol || !priceCol) {
    throw new Error("Não foi possível detectar colunas de nome e preço no CSV");
  }

  return data
    .map((row) => {
      const name = (row[nameCol] ?? "").trim();
      const rawPrice = (row[priceCol] ?? "0")
        .replace(/[R$\s]/g, "")
        .replace(",", ".");
      const price = parseFloat(rawPrice) || 0;

      if (!name) return null;

      return { name, price, raw: row };
    })
    .filter((r): r is CsvRow => r !== null);
}
