import type { AppState, Action } from "./types";

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, step: action.step };
    case "SET_NARRATIVE":
      return { ...state, narrative: action.narrative };
    case "SET_EXTRACTION":
      return {
        ...state,
        procedureName: action.procedureName,
        durationH: action.durationH,
        anesthesiaType: action.anesthesiaType,
        team: action.team,
        materials: action.materials,
      };
    case "SET_TECHNOLOGIES":
      return { ...state, technologies: action.technologies };
    case "SET_TARIFA":
      return { ...state, tarifaBase: action.tarifaBase };
    case "SET_BANDEIRA":
      return { ...state, bandeira: action.bandeira };
    case "SET_TEAM":
      return { ...state, team: action.team };
    case "SET_WEIGHT":
      return { ...state, weightKg: action.weightKg };
    case "SET_DURATION":
      return { ...state, durationH: action.durationH };
    case "SET_ANESTHESIA_TYPE":
      return { ...state, anesthesiaType: action.anesthesiaType };
    case "SET_DRUGS":
      return { ...state, drugs: action.drugs };
    case "SET_SUPPLIES":
      return { ...state, supplies: action.supplies };
    case "SET_ANEST_EQUIPS":
      return { ...state, anestEquips: action.equips };
    case "SET_O2":
      return { ...state, o2: action.o2 };
    case "SET_MATERIALS":
      return { ...state, materials: action.materials };
    case "SET_CSV":
      return { ...state, csvRows: action.csvRows };
    case "SET_PROTOCOLS":
      return { ...state, protocols: action.protocols };
    case "SET_MAINTENANCE":
      return { ...state, maintenancePct: action.pct };
    case "SET_MARGIN":
      return { ...state, marginPct: action.pct };
    case "SET_TAX":
      return { ...state, taxRate: action.rate };
    case "SET_LOADING":
      return { ...state, loading: action.loading };
    case "SET_ERROR":
      return { ...state, error: action.error };
    case "SET_API_KEY":
      return { ...state, apiKey: action.apiKey };
    default:
      return state;
  }
}
