import type { Drug } from "../state/types";

/**
 * Calcula dose, volume, frascos e custo de uma droga anestésica.
 * Retorna nova droga com campos calculados preenchidos.
 *
 * O preço efetivo é SEMPRE vialPrice (preço por frasco).
 * Quando um match CSV é aplicado, vialPrice já deve ter sido
 * convertido para preço-por-frasco na hora do match.
 */
export function calcDrug(drug: Drug, weightKg: number, durationH: number): Drug {
  if (!drug.enabled) {
    return { ...drug, doseMg: 0, volumeMl: 0, vials: 0, cost: 0 };
  }

  let doseMg: number;

  switch (drug.mode) {
    case "bolus":
      doseMg = (drug.dosePerKg ?? 0) * weightKg;
      break;
    case "infusion":
      doseMg = (drug.dosePerKg ?? 0) * weightKg * durationH;
      break;
    case "fixed":
      doseMg = drug.doseTotal ?? 0;
      break;
  }

  const volumeMl = doseMg / drug.concentration;
  const vials = Math.ceil(volumeMl / drug.vialVolume);
  const cost = vials * drug.vialPrice;

  return { ...drug, doseMg, volumeMl, vials, cost };
}

/** Recalcula todas as drogas de um kit */
export function recalcAllDrugs(
  drugs: Drug[],
  weightKg: number,
  durationH: number
): Drug[] {
  return drugs.map((d) => calcDrug(d, weightKg, durationH));
}
