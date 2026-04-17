import { norm } from "../utils";

/**
 * Grupos exclusivos — itens de grupos diferentes são INCOMPATÍVEIS entre si.
 * Dentro de um grupo pode haver subgrupos (ex: calibres de fio).
 */
const EXCLUSIVE_GROUPS: [RegExp, string][] = [
  /* Medicamentos orais ↔ insumos descartáveis */
  [/comprimido|capsula|sublingual|dragea|pastilha/i, "oral"],
  [/injetavel|ampola|frasco.?ampola|fa\b/i, "injetavel"],

  /* Fios cirúrgicos — cada tipo é exclusivo */
  [/fio.*nylon|nylon.*fio/i, "fio_nylon"],
  [/fio.*catgut|catgut/i, "fio_catgut"],
  [/fio.*vicryl|vicryl|poliglactina/i, "fio_vicryl"],
  [/fio.*prolene|prolene|polipropileno/i, "fio_prolene"],
  [/fio.*seda|seda.*fio/i, "fio_seda"],

  /* Seringa ↔ Agulha */
  [/seringa/i, "seringa"],
  [/agulha/i, "agulha"],

  /* Luva estéril ↔ procedimento */
  [/luva.*esteril|luva.*cirurgica/i, "luva_esteril"],
  [/luva.*procedimento|luva.*latex/i, "luva_procedimento"],
];

function classifyItem(name: string): string | null {
  const n = norm(name);
  for (const [rx, group] of EXCLUSIVE_GROUPS) {
    if (rx.test(n)) return group;
  }
  return null;
}

/**
 * Extrai calibre de fio (ex: "4-0", "4/0", "5-0") — se ambos têm calibre,
 * devem ser iguais.
 */
function extractSutureGauge(name: string): string | null {
  const m = name.match(/(\d)[/-]0/);
  return m ? m[1] : null;
}

/**
 * Verifica se dois itens são compatíveis para matching.
 * Retorna false se são incompatíveis (rejeição prévia ao scoring).
 */
export function isCompatible(a: string, b: string): boolean {
  const gA = classifyItem(a);
  const gB = classifyItem(b);

  // Se ambos têm classificação, devem pertencer ao MESMO grupo
  if (gA && gB && gA !== gB) return false;

  // Calibre de fio: se ambos têm, devem ser iguais
  const gaugeA = extractSutureGauge(a);
  const gaugeB = extractSutureGauge(b);
  if (gaugeA && gaugeB && gaugeA !== gaugeB) return false;

  return true;
}
