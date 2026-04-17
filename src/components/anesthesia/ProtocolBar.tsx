"use client";

import type { Protocol, AnesthesiaType } from "@/lib/state/types";

interface Props {
  protocols: Protocol[];
  onLoad: (p: Protocol) => void;
  onSave: (name: string) => void;
}

const TYPE_LABELS: Record<AnesthesiaType, string> = {
  geral: "Geral",
  raqui: "Raqui",
  sedacao: "Sedação",
};

export function ProtocolBar({ protocols, onLoad, onSave }: Props) {
  function handleSave() {
    const name = prompt("Nome do protocolo:");
    if (name?.trim()) onSave(name.trim());
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-gray-700">Protocolos Salvos</h4>
        <button
          onClick={handleSave}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          + Salvar protocolo atual
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {protocols.map((p) => (
          <button
            key={p.id}
            onClick={() => onLoad(p)}
            className="border border-gray-200 hover:border-blue-400 rounded-lg px-3 py-1.5 text-xs transition-colors"
          >
            <span className="font-medium">{p.name}</span>
            <span className="text-gray-400 ml-1">
              ({TYPE_LABELS[p.type]}, {p.weightKg}kg, {p.durationH}h)
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
