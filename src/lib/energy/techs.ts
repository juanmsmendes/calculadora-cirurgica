import type { Technology } from "../state/types";
import { uid } from "../utils";

/** Equipamentos pré-carregados da sala cirúrgica */
export function defaultTechs(durationH: number): Technology[] {
  return [
    {
      id: uid(),
      name: "Climatização 2x12000 BTU",
      watts: 2400,
      type: "continuous",
      hours: durationH,
      enabled: true,
    },
    {
      id: uid(),
      name: "Eletrocautério",
      watts: 300,
      type: "continuous",
      hours: durationH,
      enabled: true,
    },
    {
      id: uid(),
      name: "Autoclave 50L",
      watts: 3000,
      type: "cycle",
      cycleHours: 0.75, // ~45min
      enabled: true,
    },
    {
      id: uid(),
      name: "Sterrad",
      watts: 3000,
      type: "cycle",
      cycleHours: 0.917, // ~55min
      enabled: true,
    },
    {
      id: uid(),
      name: "Ultrassônico 20L",
      watts: 500,
      type: "cycle",
      cycleHours: 0.5, // ~30min
      enabled: true,
    },
    {
      id: uid(),
      name: "Foco LED",
      watts: 300,
      type: "continuous",
      hours: durationH,
      enabled: true,
    },
    {
      id: uid(),
      name: "Carro de anestesia",
      watts: 300,
      type: "continuous",
      hours: durationH,
      enabled: true,
    },
  ];
}

/** Atualiza horas de equipamentos contínuos com nova duração */
export function updateTechDuration(techs: Technology[], durationH: number): Technology[] {
  return techs.map((t) =>
    t.type === "continuous" ? { ...t, hours: durationH } : t
  );
}

/** Retorna as horas efetivas de um equipamento */
export function techHours(t: Technology): number {
  return t.type === "cycle" ? (t.cycleHours ?? 0) : (t.hours ?? 0);
}
