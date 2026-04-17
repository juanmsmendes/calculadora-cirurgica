"use client";

import { useState, useEffect } from "react";
import type { AppState, Action } from "@/lib/state/types";
import { extractFromNarrative } from "@/lib/ai/extract";
import { buildAnestKit } from "@/lib/anesthesia/kits";
import { defaultAnestEquips } from "@/lib/anesthesia/defaults";
import { defaultTechs } from "@/lib/energy/techs";
import { recalcAllDrugs } from "@/lib/anesthesia/drugCalc";
import { fmt } from "@/lib/utils";

interface SavedProcedure {
  name: string;
  date: string;
  precoFinal: number;
  snapshot: AppState;
}

interface Props {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  onNext: () => void;
}

export function Step0Procedure({ state, dispatch, onNext }: Props) {
  const [localNarrative, setLocalNarrative] = useState(state.narrative);
  const [savedList, setSavedList] = useState<SavedProcedure[]>([]);

  useEffect(() => {
    setSavedList(JSON.parse(localStorage.getItem("procedures") || "[]"));
  }, []);

  function loadSaved(p: SavedProcedure) {
    const s = p.snapshot;
    dispatch({ type: "SET_NARRATIVE", narrative: s.narrative });
    dispatch({ type: "SET_EXTRACTION", procedureName: s.procedureName, durationH: s.durationH, anesthesiaType: s.anesthesiaType, team: s.team, materials: s.materials });
    dispatch({ type: "SET_TECHNOLOGIES", technologies: s.technologies });
    dispatch({ type: "SET_TARIFA", tarifaBase: s.tarifaBase });
    dispatch({ type: "SET_BANDEIRA", bandeira: s.bandeira });
    dispatch({ type: "SET_WEIGHT", weightKg: s.weightKg });
    dispatch({ type: "SET_DRUGS", drugs: s.drugs });
    dispatch({ type: "SET_SUPPLIES", supplies: s.supplies });
    dispatch({ type: "SET_ANEST_EQUIPS", equips: s.anestEquips });
    dispatch({ type: "SET_O2", o2: s.o2 });
    dispatch({ type: "SET_CSV", csvRows: s.csvRows });
    dispatch({ type: "SET_MAINTENANCE", pct: s.maintenancePct });
    dispatch({ type: "SET_MARGIN", pct: s.marginPct });
    dispatch({ type: "SET_TAX", rate: s.taxRate });
    setLocalNarrative(s.narrative);
    onNext();
  }

  async function handleExtract() {
    const apiKey = state.apiKey;
    if (!apiKey) {
      dispatch({ type: "SET_ERROR", error: "API key não configurada. Clique em \"Sem API Key\" no canto superior direito." });
      return;
    }

    dispatch({ type: "SET_LOADING", loading: true });
    dispatch({ type: "SET_ERROR", error: null });
    dispatch({ type: "SET_NARRATIVE", narrative: localNarrative });

    try {
      const result = await extractFromNarrative(localNarrative, apiKey);

      dispatch({
        type: "SET_EXTRACTION",
        procedureName: result.procedureName,
        durationH: result.durationH,
        anesthesiaType: result.anesthesiaType,
        team: result.team,
        materials: result.materials,
      });

      const kit = buildAnestKit(result.anesthesiaType, result.durationH);
      const calculatedDrugs = recalcAllDrugs(kit.drugs, state.weightKg, result.durationH);
      dispatch({ type: "SET_DRUGS", drugs: calculatedDrugs });
      dispatch({ type: "SET_SUPPLIES", supplies: kit.supplies });
      dispatch({ type: "SET_ANEST_EQUIPS", equips: defaultAnestEquips(result.anesthesiaType) });
      dispatch({ type: "SET_TECHNOLOGIES", technologies: defaultTechs(result.durationH) });

      dispatch({ type: "SET_LOADING", loading: false });
      onNext();
    } catch (err) {
      dispatch({ type: "SET_LOADING", loading: false });
      dispatch({ type: "SET_ERROR", error: err instanceof Error ? err.message : "Erro na extração" });
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Etapa 1 — Descrição do Procedimento</h2>

      {/* Procedimentos salvos como templates */}
      {savedList.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500 font-medium">Carregar procedimento salvo:</p>
          <div className="flex flex-wrap gap-2">
            {savedList.map((p, i) => (
              <button
                key={i}
                onClick={() => loadSaved(p)}
                className="border border-gray-200 hover:border-blue-400 hover:bg-blue-50 rounded-lg px-3 py-2 text-left transition-colors"
              >
                <span className="text-sm font-medium text-blue-700">{p.name}</span>
                <span className="block text-[10px] text-gray-400">
                  {new Date(p.date).toLocaleDateString("pt-BR")} — {fmt(p.precoFinal)}
                </span>
              </button>
            ))}
          </div>
          <hr className="my-2" />
        </div>
      )}

      <p className="text-sm text-gray-500">
        Descreva o procedimento cirúrgico em linguagem natural ou carregue um procedimento salvo acima.
      </p>

      <textarea
        value={localNarrative}
        onChange={(e) => setLocalNarrative(e.target.value)}
        rows={8}
        placeholder="Ex: Colecistectomia videolaparoscópica sob anestesia geral, duração estimada 2 horas. Equipe: 1 cirurgião, 1 auxiliar, 1 anestesista, 1 instrumentador, 1 circulante. Materiais: trocarte 10mm (2), trocarte 5mm (2), clip de titânio médio (6), saco extrator..."
        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-y"
      />

      {state.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 text-sm">
          {state.error}
        </div>
      )}

      <button
        onClick={handleExtract}
        disabled={state.loading || !localNarrative.trim()}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
      >
        {state.loading ? "Extraindo..." : "Extrair e avançar →"}
      </button>
    </div>
  );
}
