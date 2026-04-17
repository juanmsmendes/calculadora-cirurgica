"use client";

import type { AnestEquip } from "@/lib/state/types";
import { Toggle } from "@/components/Toggle";
import { fmt } from "@/lib/utils";

interface Props {
  equips: AnestEquip[];
  durationH: number;
  onChange: (equips: AnestEquip[]) => void;
}

export function EquipmentCards({ equips, durationH, onChange }: Props) {
  function toggle(id: string) {
    onChange(equips.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e)));
  }

  function updateRate(id: string, rate: number) {
    onChange(equips.map((e) => (e.id === id ? { ...e, hourlyRate: rate } : e)));
  }

  const totalEquip = equips
    .filter((e) => e.enabled)
    .reduce((s, e) => s + e.hourlyRate * durationH, 0);

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-gray-700">Equipamentos Anestésicos</h4>
      <div className="flex flex-wrap gap-3">
        {equips.map((e) => (
          <div
            key={e.id}
            className={`rounded-lg border p-3 min-w-[160px] ${
              e.enabled ? "border-blue-300 bg-blue-50" : "border-gray-200 bg-gray-50"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium">{e.name}</span>
              <Toggle enabled={e.enabled} onChange={() => toggle(e.id)} />
            </div>
            <div className="flex items-center gap-1">
              <label className="text-[10px] text-gray-500">R$/h</label>
              <input
                type="number"
                min={0}
                value={e.hourlyRate}
                onChange={(ev) => updateRate(e.id, parseFloat(ev.target.value) || 0)}
                className="w-16 border rounded px-1 py-0.5 text-xs text-right"
              />
            </div>
            {e.enabled && (
              <div className="text-xs text-gray-500 mt-1">
                {fmt(e.hourlyRate * durationH)}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="text-right text-sm font-semibold">
        Total Equip.: <span className="text-blue-600">{fmt(totalEquip)}</span>
      </div>
    </div>
  );
}
