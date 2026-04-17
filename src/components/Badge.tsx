"use client";

import type { MatchSource } from "@/lib/state/types";

const BADGE_CONFIG: Record<MatchSource | "pending", { label: string; color: string }> = {
  auto: { label: "Auto", color: "bg-green-100 text-green-800" },
  approx: { label: "Aprox", color: "bg-yellow-100 text-yellow-800" },
  manual: { label: "Manual", color: "bg-blue-100 text-blue-800" },
  web: { label: "Web", color: "bg-purple-100 text-purple-800" },
  ai: { label: "IA", color: "bg-indigo-100 text-indigo-800" },
  pending: { label: "Pendente", color: "bg-gray-100 text-gray-600" },
};

export function Badge({ source }: { source?: MatchSource | "pending" }) {
  const cfg = BADGE_CONFIG[source ?? "pending"];
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}
