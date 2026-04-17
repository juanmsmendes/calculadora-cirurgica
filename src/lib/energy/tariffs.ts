import type { BandeiraTarifaria } from "../state/types";

/** Adicional por bandeira tarifária COPEL (R$/kWh) */
export const BANDEIRA_ADICIONAL: Record<BandeiraTarifaria, number> = {
  verde: 0,
  amarela: 0.01885,
  vermelha_p1: 0.04463,
  vermelha_p2: 0.07877,
  escassez: 0.14189,
};

export const BANDEIRA_LABELS: Record<BandeiraTarifaria, string> = {
  verde: "Verde",
  amarela: "Amarela",
  vermelha_p1: "Vermelha P1",
  vermelha_p2: "Vermelha P2",
  escassez: "Escassez Hídrica",
};

/** Tarifa efetiva = base + adicional da bandeira */
export function tarifaEfetiva(base: number, bandeira: BandeiraTarifaria): number {
  return base + BANDEIRA_ADICIONAL[bandeira];
}

/** Calcula custo de energia de um equipamento */
export function energyCost(
  watts: number,
  hours: number,
  tarifaBase: number,
  bandeira: BandeiraTarifaria
): number {
  const kw = watts / 1000;
  const tarifa = tarifaEfetiva(tarifaBase, bandeira);
  return kw * hours * tarifa;
}
