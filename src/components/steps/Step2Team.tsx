"use client";

import type { AppState, Action } from "@/lib/state/types";
import { fmt, uid } from "@/lib/utils";

interface Props {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

export function Step2Team({ state, dispatch }: Props) {
  const { team, durationH } = state;

  function update(id: string, field: "role" | "qty" | "hourlyRate", value: string | number) {
    dispatch({
      type: "SET_TEAM",
      team: team.map((m) =>
        m.id === id ? { ...m, [field]: value } : m
      ),
    });
  }

  function addMember() {
    dispatch({
      type: "SET_TEAM",
      team: [...team, { id: uid(), role: "", qty: 1, hourlyRate: 100 }],
    });
  }

  function removeMember(id: string) {
    dispatch({ type: "SET_TEAM", team: team.filter((m) => m.id !== id) });
  }

  const totalRH = team.reduce((s, m) => s + m.qty * m.hourlyRate * durationH, 0);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Etapa 3 — Equipe Operacional</h2>
      <p className="text-sm text-gray-500">Duração do procedimento: {durationH}h</p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-gray-500">
              <th className="py-2">Cargo</th>
              <th className="py-2 w-20 text-right">Qtd</th>
              <th className="py-2 w-28 text-right">R$/hora</th>
              <th className="py-2 w-28 text-right">Subtotal</th>
              <th className="py-2 w-10" />
            </tr>
          </thead>
          <tbody>
            {team.map((m) => (
              <tr key={m.id} className="border-b border-gray-50">
                <td className="py-1.5">
                  <input
                    value={m.role}
                    onChange={(e) => update(m.id, "role", e.target.value)}
                    className="w-full border rounded px-2 py-1 text-sm"
                  />
                </td>
                <td className="py-1.5">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={m.qty}
                    onChange={(e) => update(m.id, "qty", parseFloat(e.target.value) || 0)}
                    className="w-full border rounded px-2 py-1 text-sm text-right"
                  />
                </td>
                <td className="py-1.5">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={m.hourlyRate}
                    onChange={(e) => update(m.id, "hourlyRate", parseFloat(e.target.value) || 0)}
                    className="w-full border rounded px-2 py-1 text-sm text-right"
                  />
                </td>
                <td className="py-1.5 text-right font-medium">
                  {fmt(m.qty * m.hourlyRate * durationH)}
                </td>
                <td className="py-1.5 text-center">
                  <button
                    onClick={() => removeMember(m.id)}
                    className="text-red-400 hover:text-red-600 text-xs"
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
        onClick={addMember}
        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
      >
        + Adicionar membro
      </button>

      <div className="text-right text-sm font-semibold">
        Total RH: <span className="text-blue-600">{fmt(totalRH)}</span>
      </div>
    </div>
  );
}
