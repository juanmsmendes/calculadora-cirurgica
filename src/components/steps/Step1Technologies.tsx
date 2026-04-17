"use client";

import type { AppState, Action, BandeiraTarifaria } from "@/lib/state/types";
import { Toggle } from "@/components/Toggle";
import { fmt } from "@/lib/utils";
import { energyCost, BANDEIRA_LABELS } from "@/lib/energy/tariffs";
import { techHours, updateTechDuration } from "@/lib/energy/techs";
import { recalcAllDrugs } from "@/lib/anesthesia/drugCalc";

interface Props {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

export function Step1Technologies({ state, dispatch }: Props) {
  const { technologies, tarifaBase, bandeira, durationH } = state;

  function toggleTech(id: string) {
    dispatch({
      type: "SET_TECHNOLOGIES",
      technologies: technologies.map((t) =>
        t.id === id ? { ...t, enabled: !t.enabled } : t
      ),
    });
  }

  function changeHours(id: string, value: number) {
    const tech = technologies.find((t) => t.id === id);
    if (!tech) return;

    if (tech.type === "continuous") {
      // Continuous equipment → update global durationH + all continuous techs + recalc drugs
      dispatch({ type: "SET_DURATION", durationH: value });
      dispatch({ type: "SET_TECHNOLOGIES", technologies: updateTechDuration(technologies, value) });
      dispatch({ type: "SET_DRUGS", drugs: recalcAllDrugs(state.drugs, state.weightKg, value) });
    } else {
      // Cycle equipment → update only this item's cycleHours
      dispatch({
        type: "SET_TECHNOLOGIES",
        technologies: technologies.map((t) =>
          t.id === id ? { ...t, cycleHours: value } : t
        ),
      });
    }
  }

  const totalEnergy = technologies
    .filter((t) => t.enabled)
    .reduce((sum, t) => sum + energyCost(t.watts, techHours(t), tarifaBase, bandeira), 0);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Etapa 2 — Tecnologias da Sala</h2>

      {/* Tarifa e bandeira */}
      <div className="flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Tarifa base (R$/kWh)</label>
          <input
            type="number"
            step="0.001"
            value={tarifaBase}
            onChange={(e) => dispatch({ type: "SET_TARIFA", tarifaBase: parseFloat(e.target.value) || 0 })}
            className="w-28 border rounded px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Bandeira tarifária</label>
          <select
            value={bandeira}
            onChange={(e) => dispatch({ type: "SET_BANDEIRA", bandeira: e.target.value as BandeiraTarifaria })}
            className="border rounded px-2 py-1 text-sm"
          >
            {(Object.keys(BANDEIRA_LABELS) as BandeiraTarifaria[]).map((b) => (
              <option key={b} value={b}>{BANDEIRA_LABELS[b]}</option>
            ))}
          </select>
        </div>
        <div className="text-sm text-gray-500">
          Duração global: <span className="font-medium text-gray-800">{durationH}h</span>
          <span className="text-xs text-gray-400 ml-1">(edite nas horas dos equipamentos contínuos)</span>
        </div>
      </div>

      {/* Tabela de equipamentos */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-gray-500">
              <th className="py-2 w-10">ON</th>
              <th className="py-2">Equipamento</th>
              <th className="py-2 text-right">Potência</th>
              <th className="py-2 text-right">Horas</th>
              <th className="py-2 text-right">Custo</th>
            </tr>
          </thead>
          <tbody>
            {technologies.map((t) => {
              const h = techHours(t);
              const cost = t.enabled ? energyCost(t.watts, h, tarifaBase, bandeira) : 0;
              return (
                <tr key={t.id} className="border-b border-gray-50">
                  <td className="py-2">
                    <Toggle enabled={t.enabled} onChange={() => toggleTech(t.id)} />
                  </td>
                  <td className="py-2">{t.name}</td>
                  <td className="py-2 text-right text-gray-500">{t.watts}W</td>
                  <td className="py-2 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={h}
                        onChange={(e) => changeHours(t.id, parseFloat(e.target.value) || 0)}
                        className="w-20 border rounded px-2 py-1 text-sm text-right"
                      />
                      <span className="text-xs text-gray-400">
                        h ({t.type === "cycle" ? "ciclo" : "contínuo"})
                      </span>
                    </div>
                  </td>
                  <td className="py-2 text-right font-medium">{fmt(cost)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="text-right text-sm font-semibold">
        Total Energia: <span className="text-blue-600">{fmt(totalEnergy)}</span>
      </div>
    </div>
  );
}
