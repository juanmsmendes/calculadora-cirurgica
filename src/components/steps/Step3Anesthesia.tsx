"use client";

import { useCallback } from "react";
import type { AppState, Action, AnesthesiaType, Protocol } from "@/lib/state/types";
import { buildAnestKit } from "@/lib/anesthesia/kits";
import { defaultAnestEquips } from "@/lib/anesthesia/defaults";
import { recalcAllDrugs } from "@/lib/anesthesia/drugCalc";
import { parseCsvFile } from "@/lib/csv/parser";
import { parsePdfFile } from "@/lib/csv/pdfParser";
import { matchAllItems } from "@/lib/matching/matchItems";
import { matchAllDrugs } from "@/lib/matching/matchDrugs";
import { aiReconcile } from "@/lib/ai/reconcile";
import { aiReview } from "@/lib/ai/review";
import { fmt, uid } from "@/lib/utils";

import { DrugTable } from "@/components/anesthesia/DrugTable";
import { SupplyTable } from "@/components/anesthesia/SupplyTable";
import { O2Section } from "@/components/anesthesia/O2Section";
import { EquipmentCards } from "@/components/anesthesia/EquipmentCards";
import { ProtocolBar } from "@/components/anesthesia/ProtocolBar";
import { SummaryBar } from "@/components/SummaryBar";

interface Props {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const TYPE_LABELS: Record<AnesthesiaType, string> = {
  geral: "Anestesia Geral",
  raqui: "Raquianestesia",
  sedacao: "Sedação",
};

export function Step3Anesthesia({ state, dispatch }: Props) {
  const { anesthesiaType, weightKg, durationH, drugs, supplies, anestEquips, o2, csvRows, protocols, materials } = state;

  /* ── Rebuild kit on type change ── */
  function changeType(type: AnesthesiaType) {
    dispatch({ type: "SET_ANESTHESIA_TYPE", anesthesiaType: type });
    const kit = buildAnestKit(type, durationH);
    const calculatedDrugs = recalcAllDrugs(kit.drugs, weightKg, durationH);
    dispatch({ type: "SET_DRUGS", drugs: calculatedDrugs });
    dispatch({ type: "SET_SUPPLIES", supplies: kit.supplies });
    dispatch({ type: "SET_ANEST_EQUIPS", equips: defaultAnestEquips(type) });
  }

  /* ── Rebuild on weight/duration change ── */
  function changeWeight(w: number) {
    dispatch({ type: "SET_WEIGHT", weightKg: w });
    dispatch({ type: "SET_DRUGS", drugs: recalcAllDrugs(drugs, w, durationH) });
  }

  function changeDuration(d: number) {
    dispatch({ type: "SET_DURATION", durationH: d });
    const kit = buildAnestKit(anesthesiaType, d);
    dispatch({ type: "SET_DRUGS", drugs: recalcAllDrugs(drugs.length > 0 ? drugs : kit.drugs, weightKg, d) });
    dispatch({ type: "SET_SUPPLIES", supplies: kit.supplies });
  }

  /* ── CSV / PDF upload ── */
  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = state.apiKey;

    dispatch({ type: "SET_LOADING", loading: true });
    try {
      let rows;
      if (file.name.toLowerCase().endsWith(".pdf")) {
        if (!apiKey) throw new Error("API key necessária para ler PDFs. Configure no canto superior direito.");
        rows = await parsePdfFile(file, apiKey);
      } else {
        rows = await parseCsvFile(file);
      }
      dispatch({ type: "SET_CSV", csvRows: rows });

      // Auto-match drogas
      const drugMatches = matchAllDrugs(drugs, rows);
      const updatedDrugs = drugs.map((d, i) => {
        const m = drugMatches[i];
        if (!m) return d;
        return { ...d, match: m, vialPrice: m.unitPrice };
      });
      dispatch({ type: "SET_DRUGS", drugs: recalcAllDrugs(updatedDrugs, weightKg, durationH) });

      // Auto-match insumos
      const supplyMatches = matchAllItems(supplies, rows);
      const updatedSupplies = supplies.map((s, i) => {
        const m = supplyMatches[i];
        if (!m) return s;
        return { ...s, match: m, unitPrice: m.unitPrice };
      });
      dispatch({ type: "SET_SUPPLIES", supplies: updatedSupplies });

      // Auto-match materiais cirúrgicos
      const matMatches = matchAllItems(materials, rows);
      const updatedMats = materials.map((m, i) => {
        const match = matMatches[i];
        if (!match) return m;
        return { ...m, match, unitPrice: match.unitPrice };
      });
      dispatch({ type: "SET_MATERIALS", materials: updatedMats });

      // Auto-conciliação IA (camada 2)
      if (apiKey) {
        try {
          // Concilia drogas pendentes
          const drugItems = updatedDrugs.map((d) => ({ name: d.name, currentMatch: d.match }));
          const drugReconcile = await aiReconcile(
            drugItems,
            rows.map((r) => r.name),
            rows.map((r) => r.price),
            apiKey
          );

          let finalDrugs = [...updatedDrugs];
          drugReconcile.updates.forEach((result, idx) => {
            if (idx < finalDrugs.length) {
              if (result === null) {
                finalDrugs[idx] = { ...finalDrugs[idx], match: undefined };
              } else {
                finalDrugs[idx] = { ...finalDrugs[idx], match: result, vialPrice: result.unitPrice };
              }
            }
          });
          dispatch({ type: "SET_DRUGS", drugs: recalcAllDrugs(finalDrugs, weightKg, durationH) });

          // Concilia insumos pendentes
          const supplyItems = updatedSupplies.map((s) => ({ name: s.name, currentMatch: s.match }));
          const supplyReconcile = await aiReconcile(
            supplyItems,
            rows.map((r) => r.name),
            rows.map((r) => r.price),
            apiKey
          );

          let finalSupplies = [...updatedSupplies];
          supplyReconcile.updates.forEach((result, idx) => {
            if (idx < finalSupplies.length) {
              if (result === null) {
                finalSupplies[idx] = { ...finalSupplies[idx], match: undefined };
              } else {
                finalSupplies[idx] = { ...finalSupplies[idx], match: result, unitPrice: result.unitPrice };
              }
            }
          });
          dispatch({ type: "SET_SUPPLIES", supplies: finalSupplies });
        } catch {
          // AI reconciliation is best-effort
        }
      }

      dispatch({ type: "SET_LOADING", loading: false });
    } catch (err) {
      dispatch({ type: "SET_LOADING", loading: false });
      dispatch({ type: "SET_ERROR", error: err instanceof Error ? err.message : "Erro no CSV" });
    }
  }, [drugs, supplies, materials, weightKg, durationH, dispatch, state.apiKey]);

  /* ── AI Review ── */
  async function handleAiReview() {
    const apiKey = state.apiKey;
    if (!apiKey) return;

    const pairs = [
      ...drugs.filter((d) => d.match).map((d) => ({ itemName: d.name, csvName: d.match!.csvName })),
      ...supplies.filter((s) => s.match).map((s) => ({ itemName: s.name, csvName: s.match!.csvName })),
    ];

    if (pairs.length === 0) {
      alert("Nenhum match para revisar.");
      return;
    }

    dispatch({ type: "SET_LOADING", loading: true });
    try {
      const results = await aiReview(pairs, apiKey);
      const errors = results.filter((r) => r.verdict === "errado");
      const warnings = results.filter((r) => r.verdict === "duvidoso");

      // Desfaz matches errados
      if (errors.length > 0) {
        const errorNames = new Set(errors.map((e) => e.pair.itemName));
        dispatch({
          type: "SET_DRUGS",
          drugs: recalcAllDrugs(
            drugs.map((d) => (errorNames.has(d.name) ? { ...d, match: undefined } : d)),
            weightKg,
            durationH
          ),
        });
        dispatch({
          type: "SET_SUPPLIES",
          supplies: supplies.map((s) => (errorNames.has(s.name) ? { ...s, match: undefined } : s)),
        });
      }

      alert(
        `Revisão IA concluída:\n✅ ${results.length - errors.length - warnings.length} OK\n⚠️ ${warnings.length} Duvidosos\n❌ ${errors.length} Errados (desfeitos)`
      );
    } catch (err) {
      alert("Erro na revisão: " + (err instanceof Error ? err.message : "desconhecido"));
    }
    dispatch({ type: "SET_LOADING", loading: false });
  }

  /* ── Protocols ── */
  function loadProtocol(p: Protocol) {
    dispatch({ type: "SET_ANESTHESIA_TYPE", anesthesiaType: p.type });
    dispatch({ type: "SET_WEIGHT", weightKg: p.weightKg });
    dispatch({ type: "SET_DURATION", durationH: p.durationH });
    const kit = buildAnestKit(p.type, p.durationH);
    dispatch({ type: "SET_DRUGS", drugs: recalcAllDrugs(kit.drugs, p.weightKg, p.durationH) });
    dispatch({ type: "SET_SUPPLIES", supplies: kit.supplies });
    dispatch({ type: "SET_ANEST_EQUIPS", equips: defaultAnestEquips(p.type) });
  }

  function saveProtocol(name: string) {
    const p: Protocol = {
      id: uid(),
      name,
      type: anesthesiaType,
      weightKg,
      durationH,
      drugs,
      supplies,
    };
    dispatch({ type: "SET_PROTOCOLS", protocols: [...protocols, p] });
  }

  /* ── Totals ── */
  const totalDrugs = drugs.filter((d) => d.enabled).reduce((s, d) => s + (d.cost ?? 0), 0);
  const totalSupplies = supplies.reduce((s, it) => s + it.qty * (it.match?.unitPrice ?? it.unitPrice), 0);
  const o2Cost = o2.enabled ? ((o2.flowLPerMin * durationH * 60) / 1000) * o2.pricePerM3 : 0;
  const totalEquip = anestEquips.filter((e) => e.enabled).reduce((s, e) => s + e.hourlyRate * durationH, 0);
  const totalAnesthesia = totalDrugs + totalSupplies + o2Cost + totalEquip;

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Etapa 4 — Anestesia</h2>

      {/* A) Upload CSV / PDF */}
      <div className="flex flex-wrap items-center gap-3 p-3 bg-gray-50 rounded-lg border">
        <label className="text-sm font-medium">Upload Fornecedor (CSV ou PDF):</label>
        <input
          type="file"
          accept=".csv,.pdf"
          onChange={handleFileUpload}
          className="text-xs"
        />
        {csvRows.length > 0 && (
          <span className="text-xs text-gray-500">{csvRows.length} itens carregados</span>
        )}
        <button
          onClick={handleAiReview}
          disabled={state.loading}
          className="ml-auto bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-3 py-1.5 rounded text-xs font-medium"
        >
          {state.loading ? "Processando..." : "🧠 Revisar matches com IA"}
        </button>
      </div>

      {/* B) Protocolos */}
      <ProtocolBar protocols={protocols} onLoad={loadProtocol} onSave={saveProtocol} />

      {/* C) Seletor de tipo */}
      <div className="flex gap-2">
        {(["geral", "raqui", "sedacao"] as AnesthesiaType[]).map((t) => (
          <button
            key={t}
            onClick={() => changeType(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              anesthesiaType === t
                ? "bg-blue-600 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            }`}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {/* D) Peso + Duração */}
      <div className="flex flex-wrap gap-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Peso (kg)</label>
          <input
            type="number"
            min={1}
            value={weightKg}
            onChange={(e) => changeWeight(parseFloat(e.target.value) || 70)}
            className="w-24 border rounded px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Duração (h)</label>
          <input
            type="number"
            min={0.5}
            step={0.5}
            value={durationH}
            onChange={(e) => changeDuration(parseFloat(e.target.value) || 1)}
            className="w-24 border rounded px-2 py-1 text-sm"
          />
        </div>
      </div>

      {/* E) DrugTable */}
      <DrugTable
        drugs={drugs}
        csvRows={csvRows}
        weightKg={weightKg}
        durationH={durationH}
        onChange={(d) => dispatch({ type: "SET_DRUGS", drugs: d })}
      />

      {/* F) O₂ */}
      <O2Section
        o2={o2}
        durationH={durationH}
        onChange={(o) => dispatch({ type: "SET_O2", o2: o })}
      />

      {/* G) Equipment */}
      <EquipmentCards
        equips={anestEquips}
        durationH={durationH}
        onChange={(eq) => dispatch({ type: "SET_ANEST_EQUIPS", equips: eq })}
      />

      {/* H) SupplyTable */}
      <SupplyTable
        supplies={supplies}
        csvRows={csvRows}
        onChange={(s) => dispatch({ type: "SET_SUPPLIES", supplies: s })}
      />

      {/* I) Summary */}
      <SummaryBar
        items={[
          { label: "Drogas", value: totalDrugs },
          { label: "Insumos", value: totalSupplies },
          { label: "Gases", value: o2Cost },
          { label: "Equip", value: totalEquip },
        ]}
        total={totalAnesthesia}
        totalLabel="TOTAL ANESTESIA"
      />
    </div>
  );
}
