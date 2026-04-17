import type { AppState } from "./types";
import { defaultTechs } from "../energy/techs";
import { buildDrugKit, buildSupplyKit } from "../anesthesia/kits";
import { defaultAnestEquips, defaultO2, DEFAULT_PROTOCOLS } from "../anesthesia/defaults";

const DEFAULT_DURATION = 2;

export const initialState: AppState = {
  step: 0,

  /* Etapa 1 */
  narrative: "",
  procedureName: "",
  durationH: DEFAULT_DURATION,
  anesthesiaType: "geral",

  /* Etapa 2 */
  technologies: defaultTechs(DEFAULT_DURATION),
  tarifaBase: 0.656,
  bandeira: "verde",

  /* Etapa 3 */
  team: [],

  /* Etapa 4 */
  weightKg: 70,
  drugs: buildDrugKit("geral"),
  supplies: buildSupplyKit("geral", DEFAULT_DURATION),
  anestEquips: defaultAnestEquips("geral"),
  o2: defaultO2(),
  protocols: DEFAULT_PROTOCOLS,

  /* Etapa 5 */
  materials: [],

  /* CSV */
  csvRows: [],

  /* Etapas 6-8 */
  maintenancePct: 0.05,
  marginPct: 0.30,
  taxRate: 0.19,

  /* UI */
  loading: false,
  error: null,

  /* API Key */
  apiKey: "",
};
