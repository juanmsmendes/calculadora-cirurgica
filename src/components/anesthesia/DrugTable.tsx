"use client";

import type { Drug, CsvRow, MatchResult } from "@/lib/state/types";
import { Toggle } from "@/components/Toggle";
import { CsvPicker } from "@/components/CsvPicker";
import { fmt, uid } from "@/lib/utils";
import { calcDrug } from "@/lib/anesthesia/drugCalc";

interface Props {
  drugs: Drug[];
  csvRows: CsvRow[];
  weightKg: number;
  durationH: number;
  onChange: (drugs: Drug[]) => void;
}

/**
 * Heurística: se o preço CSV parece ser por mL (muito baixo p/ ser frasco),
 * converte para preço por frasco multiplicando pelo volume do frasco.
 *
 * Ex: CSV = R$0,35/mL → frasco 20mL → R$7,00/frasco
 */
function toVialPrice(csvUnitPrice: number, drug: Drug): number {
  // Se o preço CSV é menor que R$1 e o frasco é ≥5mL,
  // provavelmente é preço por mL
  if (csvUnitPrice < 1 && drug.vialVolume >= 5) {
    return csvUnitPrice * drug.vialVolume;
  }
  // Se o preço CSV é muito baixo vs preço default do frasco (< 10% do default),
  // provavelmente é preço por mL
  if (drug.vialPrice > 0 && csvUnitPrice < drug.vialPrice * 0.1) {
    return csvUnitPrice * drug.vialVolume;
  }
  return csvUnitPrice;
}

export function DrugTable({ drugs, csvRows, weightKg, durationH, onChange }: Props) {
  function updateDrug(id: string, patch: Partial<Drug>) {
    onChange(
      drugs.map((d) => {
        if (d.id !== id) return d;
        const updated = { ...d, ...patch };
        return calcDrug(updated, weightKg, durationH);
      })
    );
  }

  function setMatch(id: string, match: MatchResult) {
    const drug = drugs.find((d) => d.id === id);
    if (!drug) return;
    const vialPrice = toVialPrice(match.unitPrice, drug);
    updateDrug(id, { match, vialPrice });
  }

  function clearMatch(id: string) {
    updateDrug(id, { match: undefined });
  }

  function addDrug() {
    const newDrug: Drug = {
      id: uid(), name: "", enabled: true, mode: "fixed",
      doseTotal: 0, concentration: 1, vialVolume: 1, vialPrice: 0,
    };
    onChange([...drugs, newDrug]);
  }

  function removeDrug(id: string) {
    onChange(drugs.filter((d) => d.id !== id));
  }

  function refreshDrug(id: string) {
    onChange(
      drugs.map((d) => (d.id === id ? calcDrug(d, weightKg, durationH) : d))
    );
  }

  const totalDrugs = drugs
    .filter((d) => d.enabled)
    .reduce((s, d) => s + (d.cost ?? 0), 0);

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-gray-700">Medicamentos (Drogas)</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b text-left text-[10px] text-gray-500 uppercase">
              <th className="py-1.5 w-8">ON</th>
              <th className="py-1.5">Droga</th>
              <th className="py-1.5 text-right">Dose</th>
              <th className="py-1.5 text-right">Conc.</th>
              <th className="py-1.5 text-right">Frasco</th>
              <th className="py-1.5 text-right">R$/frasco</th>
              <th className="py-1.5 min-w-[180px]">Ref. CSV</th>
              <th className="py-1.5 text-right">mL calc.</th>
              <th className="py-1.5 text-right">Frascos</th>
              <th className="py-1.5 text-right">Custo</th>
              <th className="py-1.5 w-6" />
            </tr>
          </thead>
          <tbody>
            {drugs.map((d) => (
              <tr key={d.id} className={`border-b border-gray-50 ${!d.enabled ? "opacity-40" : ""}`}>
                <td className="py-1">
                  <Toggle enabled={d.enabled} onChange={(v) => updateDrug(d.id, { enabled: v })} />
                </td>
                <td className="py-1 font-medium">
                  <input
                    value={d.name}
                    onChange={(ev) => updateDrug(d.id, { name: ev.target.value })}
                    className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-400 outline-none text-xs px-0.5 py-0.5"
                  />
                </td>
                <td className="py-1 text-right text-gray-500">
                  {d.mode === "fixed"
                    ? `${d.doseTotal}mg`
                    : `${d.dosePerKg}${d.mode === "infusion" ? "mg/kg/h" : "mg/kg"}`}
                </td>
                <td className="py-1 text-right text-gray-500">{d.concentration}mg/mL</td>
                <td className="py-1 text-right text-gray-500">{d.vialVolume}mL</td>
                <td className="py-1 text-right">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={d.vialPrice}
                    onChange={(e) => updateDrug(d.id, { vialPrice: parseFloat(e.target.value) || 0 })}
                    className="w-20 border rounded px-1 py-0.5 text-right text-xs"
                  />
                </td>
                <td className="py-1">
                  <CsvPicker
                    csvRows={csvRows}
                    match={d.match}
                    onSelect={(m) => setMatch(d.id, m)}
                    onClear={() => clearMatch(d.id)}
                  />
                </td>
                <td className="py-1 text-right text-gray-500">{(d.volumeMl ?? 0).toFixed(1)}</td>
                <td className="py-1 text-right font-medium">{d.vials ?? 0}</td>
                <td className="py-1 text-right font-medium">{fmt(d.cost ?? 0)}</td>
                <td className="py-1 text-center space-x-1">
                  <button
                    onClick={() => refreshDrug(d.id)}
                    className="text-gray-400 hover:text-blue-600"
                    title="Recalcular"
                  >
                    ↻
                  </button>
                  <button
                    onClick={() => removeDrug(d.id)}
                    className="text-red-400 hover:text-red-600"
                    title="Remover"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        onClick={addDrug}
        className="text-blue-600 hover:text-blue-800 text-xs font-medium"
      >
        + Adicionar droga
      </button>

      <div className="text-right text-sm font-semibold">
        Total Drogas: <span className="text-blue-600">{fmt(totalDrugs)}</span>
      </div>
    </div>
  );
}
