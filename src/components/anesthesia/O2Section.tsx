"use client";

import type { O2Config } from "@/lib/state/types";
import { Toggle } from "@/components/Toggle";
import { fmt } from "@/lib/utils";

interface Props {
  o2: O2Config;
  durationH: number;
  onChange: (o2: O2Config) => void;
}

export function O2Section({ o2, durationH, onChange }: Props) {
  const durationMin = durationH * 60;
  const m3 = (o2.flowLPerMin * durationMin) / 1000;
  const cost = o2.enabled ? m3 * o2.pricePerM3 : 0;

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-gray-700">O₂ Medicinal</h4>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Toggle enabled={o2.enabled} onChange={(v) => onChange({ ...o2, enabled: v })} label="Ativo" />
        <div>
          <label className="text-xs text-gray-500">Fluxo (L/min)</label>
          <input
            type="number"
            min={0}
            step={0.5}
            value={o2.flowLPerMin}
            onChange={(e) => onChange({ ...o2, flowLPerMin: parseFloat(e.target.value) || 0 })}
            className="ml-2 w-20 border rounded px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500">R$/m³</label>
          <input
            type="number"
            min={0}
            step={1}
            value={o2.pricePerM3}
            onChange={(e) => onChange({ ...o2, pricePerM3: parseFloat(e.target.value) || 0 })}
            className="ml-2 w-20 border rounded px-2 py-1 text-sm"
          />
        </div>
        {o2.enabled && (
          <div className="text-xs text-gray-500">
            {o2.flowLPerMin} L/min × {durationMin} min = {m3.toFixed(3)} m³ × R${o2.pricePerM3} ={" "}
            <span className="font-medium text-gray-800">{fmt(cost)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
