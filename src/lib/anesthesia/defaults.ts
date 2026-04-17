import type { AnestEquip, O2Config, Protocol, AnesthesiaType } from "../state/types";
import { uid } from "../utils";

/* ── Equipamentos anestésicos ── */
export function defaultAnestEquips(type: AnesthesiaType): AnestEquip[] {
  const base: AnestEquip[] = [
    { id: uid(), name: "Ventilador mecânico", enabled: type === "geral", hourlyRate: 50 },
    { id: uid(), name: "Monitor multiparamétrico", enabled: true, hourlyRate: 40 },
    { id: uid(), name: "Bomba de infusão", enabled: type !== "raqui", hourlyRate: 30 },
  ];
  return base;
}

/* ── O₂ padrão ── */
export function defaultO2(): O2Config {
  return { enabled: true, flowLPerMin: 2, pricePerM3: 22 };
}

/* ── Protocolos pré-carregados ── */
export const DEFAULT_PROTOCOLS: Protocol[] = [
  {
    id: "proto_geral_3h",
    name: "Geral padrão 3h",
    type: "geral",
    weightKg: 70,
    durationH: 3,
    drugs: [],
    supplies: [],
  },
  {
    id: "proto_raqui_2h",
    name: "Raqui ortopédica 2h",
    type: "raqui",
    weightKg: 70,
    durationH: 2,
    drugs: [],
    supplies: [],
  },
  {
    id: "proto_sedacao_1h",
    name: "Sedação ambulatorial 1h",
    type: "sedacao",
    weightKg: 70,
    durationH: 1,
    drugs: [],
    supplies: [],
  },
];
