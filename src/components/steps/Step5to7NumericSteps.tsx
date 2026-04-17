"use client";

import type { AppState, Action } from "@/lib/state/types";
import { pct } from "@/lib/utils";

interface Props {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  stepIndex: number; // 5=maintenance, 6=margin, 7=tax
}

const CONFIG = {
  5: {
    title: "Etapa 6 — Manutenção",
    description: "Percentual para cobrir manutenção de equipamentos e infraestrutura do centro cirúrgico.",
    label: "Percentual de manutenção",
    formula: "custo_com_manut = custo_base × (1 + %)",
    defaultVal: 0.05,
  },
  6: {
    title: "Etapa 7 — Margem de Lucro",
    description: "Margem aplicada sobre o custo com manutenção.",
    label: "Percentual de margem",
    formula: "preço_antes_imp = com_manut × (1 + %)",
    defaultVal: 0.30,
  },
  7: {
    title: "Etapa 8 — Alíquota Fiscal",
    description: "Alíquota de impostos aplicada por gross-up (embutida no preço final).",
    label: "Alíquota fiscal",
    formula: "preço_final = antes_imp ÷ (1 - alíquota)",
    defaultVal: 0.19,
  },
} as const;

export function Step5to7NumericSteps({ state, dispatch, stepIndex }: Props) {
  const cfg = CONFIG[stepIndex as keyof typeof CONFIG];
  if (!cfg) return null;

  const value =
    stepIndex === 5 ? state.maintenancePct : stepIndex === 6 ? state.marginPct : state.taxRate;

  function handleChange(v: number) {
    if (stepIndex === 5) dispatch({ type: "SET_MAINTENANCE", pct: v });
    else if (stepIndex === 6) dispatch({ type: "SET_MARGIN", pct: v });
    else dispatch({ type: "SET_TAX", rate: v });
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">{cfg.title}</h2>
      <p className="text-sm text-gray-500">{cfg.description}</p>

      <div className="flex items-center gap-4">
        <label className="text-sm font-medium">{cfg.label}:</label>
        <input
          type="number"
          min={0}
          max={1}
          step={0.01}
          value={value}
          onChange={(e) => handleChange(parseFloat(e.target.value) || 0)}
          className="w-28 border rounded px-3 py-2 text-sm"
        />
        <span className="text-lg font-bold text-blue-600">{pct(value)}</span>
      </div>

      <div className="flex items-center gap-2">
        {[0.01, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].map((preset) => (
          <button
            key={preset}
            onClick={() => handleChange(preset)}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              Math.abs(value - preset) < 0.001
                ? "bg-blue-600 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            }`}
          >
            {pct(preset)}
          </button>
        ))}
      </div>

      <div className="bg-gray-50 rounded-lg px-4 py-3 text-xs text-gray-600 font-mono">
        Fórmula: {cfg.formula}
      </div>
    </div>
  );
}
