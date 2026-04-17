"use client";

import type { Supply, CsvRow, MatchResult } from "@/lib/state/types";
import { CsvPicker } from "@/components/CsvPicker";
import { fmt, uid } from "@/lib/utils";

interface Props {
  supplies: Supply[];
  csvRows: CsvRow[];
  onChange: (supplies: Supply[]) => void;
}

export function SupplyTable({ supplies, csvRows, onChange }: Props) {
  function updateSupply(id: string, patch: Partial<Supply>) {
    onChange(supplies.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function setMatch(id: string, match: MatchResult) {
    updateSupply(id, { match, unitPrice: match.unitPrice });
  }

  function clearMatch(id: string) {
    updateSupply(id, { match: undefined });
  }

  function removeSupply(id: string) {
    onChange(supplies.filter((s) => s.id !== id));
  }

  function addSupply() {
    onChange([
      ...supplies,
      { id: uid(), name: "", category: "Outros", qty: 1, unitPrice: 0 },
    ]);
  }

  // Agrupa por categoria
  const categories = [...new Set(supplies.map((s) => s.category))];

  const totalSupplies = supplies.reduce(
    (s, it) => s + it.qty * (it.match?.unitPrice ?? it.unitPrice),
    0
  );

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-gray-700">Insumos Anestésicos</h4>

      {categories.map((cat) => (
        <div key={cat}>
          <h5 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{cat}</h5>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-left text-[10px] text-gray-500 uppercase">
                  <th className="py-1">Nome</th>
                  <th className="py-1 w-16 text-right">Qtd</th>
                  <th className="py-1 w-20 text-right">R$/un.</th>
                  <th className="py-1 w-20 text-right">Subtotal</th>
                  <th className="py-1 min-w-[180px]">Ref. CSV</th>
                  <th className="py-1 w-14" />
                </tr>
              </thead>
              <tbody>
                {supplies
                  .filter((s) => s.category === cat)
                  .map((s) => {
                    const price = s.match?.unitPrice ?? s.unitPrice;
                    return (
                      <tr key={s.id} className="border-b border-gray-50">
                        <td className="py-1">
                          <input
                            value={s.name}
                            onChange={(e) => updateSupply(s.id, { name: e.target.value })}
                            className="w-full border rounded px-1.5 py-0.5 text-xs"
                          />
                        </td>
                        <td className="py-1">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={s.qty}
                            onChange={(e) => updateSupply(s.id, { qty: parseFloat(e.target.value) || 0 })}
                            className="w-full border rounded px-1.5 py-0.5 text-xs text-right"
                          />
                        </td>
                        <td className="py-1">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={price}
                            onChange={(e) => updateSupply(s.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                            className="w-full border rounded px-1.5 py-0.5 text-xs text-right"
                          />
                        </td>
                        <td className="py-1 text-right font-medium">{fmt(s.qty * price)}</td>
                        <td className="py-1">
                          <CsvPicker
                            csvRows={csvRows}
                            match={s.match}
                            onSelect={(m) => setMatch(s.id, m)}
                            onClear={() => clearMatch(s.id)}
                          />
                        </td>
                        <td className="py-1 text-center space-x-1">
                          <button
                            onClick={() => removeSupply(s.id)}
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
        </div>
      ))}

      <button
        onClick={addSupply}
        className="text-blue-600 hover:text-blue-800 text-xs font-medium"
      >
        + Adicionar insumo
      </button>

      <div className="text-right text-sm font-semibold">
        Total Insumos: <span className="text-blue-600">{fmt(totalSupplies)}</span>
      </div>
    </div>
  );
}
