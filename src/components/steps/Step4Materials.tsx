"use client";

import type { AppState, Action, MatchResult } from "@/lib/state/types";
import { CsvPicker } from "@/components/CsvPicker";
import { fmt, uid } from "@/lib/utils";
import { parseCsvFile } from "@/lib/csv/parser";
import { parsePdfFile } from "@/lib/csv/pdfParser";
import { matchAllItems } from "@/lib/matching/matchItems";

interface Props {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

export function Step4Materials({ state, dispatch }: Props) {
  const { materials, csvRows } = state;

  function updateMaterial(id: string, patch: Partial<(typeof materials)[0]>) {
    dispatch({
      type: "SET_MATERIALS",
      materials: materials.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  }

  function setMatch(id: string, match: MatchResult) {
    updateMaterial(id, { match, unitPrice: match.unitPrice });
  }

  function clearMatch(id: string) {
    updateMaterial(id, { match: undefined });
  }

  function removeMaterial(id: string) {
    dispatch({ type: "SET_MATERIALS", materials: materials.filter((m) => m.id !== id) });
  }

  function addMaterial() {
    dispatch({
      type: "SET_MATERIALS",
      materials: [...materials, { id: uid(), name: "", qty: 1, unitPrice: 0 }],
    });
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    dispatch({ type: "SET_LOADING", loading: true });
    try {
      let rows;
      if (file.name.toLowerCase().endsWith(".pdf")) {
        const apiKey = state.apiKey;
        if (!apiKey) throw new Error("API key necessária para ler PDFs.");
        rows = await parsePdfFile(file, apiKey);
      } else {
        rows = await parseCsvFile(file);
      }
      dispatch({ type: "SET_CSV", csvRows: rows });

      const matches = matchAllItems(materials, rows);
      dispatch({
        type: "SET_MATERIALS",
        materials: materials.map((m, i) => {
          const match = matches[i];
          if (!match) return m;
          return { ...m, match, unitPrice: match.unitPrice };
        }),
      });
    } catch (err) {
      dispatch({ type: "SET_ERROR", error: err instanceof Error ? err.message : "Erro no CSV" });
    }
    dispatch({ type: "SET_LOADING", loading: false });
  }

  const total = materials.reduce((s, m) => s + m.qty * (m.match?.unitPrice ?? m.unitPrice), 0);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Etapa 5 — Materiais Cirúrgicos</h2>

      {csvRows.length === 0 && (
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
          <label className="text-sm font-medium">Upload Fornecedor (CSV ou PDF):</label>
          <input type="file" accept=".csv,.pdf" onChange={handleFileUpload} className="text-xs" />
        </div>
      )}

      {csvRows.length > 0 && (
        <p className="text-xs text-gray-500">{csvRows.length} itens no CSV carregado</p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b text-left text-[10px] text-gray-500 uppercase">
              <th className="py-1.5">Material</th>
              <th className="py-1.5 w-16 text-right">Qtd</th>
              <th className="py-1.5 w-24 text-right">R$/un.</th>
              <th className="py-1.5 w-24 text-right">Subtotal</th>
              <th className="py-1.5 min-w-[180px]">Ref. CSV</th>
              <th className="py-1.5 w-14" />
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => {
              const price = m.match?.unitPrice ?? m.unitPrice;
              return (
                <tr key={m.id} className="border-b border-gray-50">
                  <td className="py-1">
                    <input
                      value={m.name}
                      onChange={(e) => updateMaterial(m.id, { name: e.target.value })}
                      className="w-full border rounded px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="py-1">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={m.qty}
                      onChange={(e) => updateMaterial(m.id, { qty: parseFloat(e.target.value) || 0 })}
                      className="w-full border rounded px-2 py-1 text-xs text-right"
                    />
                  </td>
                  <td className="py-1">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={price}
                      onChange={(e) => updateMaterial(m.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                      className="w-full border rounded px-2 py-1 text-xs text-right"
                    />
                  </td>
                  <td className="py-1 text-right font-medium">{fmt(m.qty * price)}</td>
                  <td className="py-1">
                    <CsvPicker
                      csvRows={csvRows}
                      match={m.match}
                      onSelect={(match) => setMatch(m.id, match)}
                      onClear={() => clearMatch(m.id)}
                    />
                  </td>
                  <td className="py-1 text-center">
                    <button
                      onClick={() => removeMaterial(m.id)}
                      className="text-red-400 hover:text-red-600 text-xs"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button
        onClick={addMaterial}
        className="text-blue-600 hover:text-blue-800 text-xs font-medium"
      >
        + Adicionar material
      </button>

      <div className="text-right text-sm font-semibold">
        Total Materiais: <span className="text-blue-600">{fmt(total)}</span>
      </div>
    </div>
  );
}
