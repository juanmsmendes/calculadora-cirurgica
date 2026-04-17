"use client";

import { fmt } from "@/lib/utils";

interface SummaryItem {
  label: string;
  value: number;
}

export function SummaryBar({ items, total, totalLabel }: {
  items: SummaryItem[];
  total: number;
  totalLabel?: string;
}) {
  return (
    <div className="bg-gray-900 text-white rounded-lg px-4 py-3 flex flex-wrap items-center gap-4 text-sm">
      {items.map((it) => (
        <div key={it.label} className="flex gap-1.5">
          <span className="text-gray-400">{it.label}:</span>
          <span className="font-medium">{fmt(it.value)}</span>
        </div>
      ))}
      <div className="ml-auto flex gap-1.5 text-base font-bold">
        <span className="text-gray-300">{totalLabel ?? "TOTAL"}:</span>
        <span className="text-green-400">{fmt(total)}</span>
      </div>
    </div>
  );
}
