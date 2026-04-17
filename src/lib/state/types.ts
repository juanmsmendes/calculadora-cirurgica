/* ───────────────────────────── Tipos centrais ───────────────────────────── */

export type AnesthesiaType = "geral" | "raqui" | "sedacao";

export type MatchSource = "auto" | "approx" | "manual" | "web" | "ai";

export type BandeiraTarifaria =
  | "verde"
  | "amarela"
  | "vermelha_p1"
  | "vermelha_p2"
  | "escassez";

/* ── CSV ── */
export interface CsvRow {
  name: string;
  price: number;
  raw: Record<string, string>;
}

/* ── Matching ── */
export interface MatchResult {
  csvIndex: number;
  csvName: string;
  unitPrice: number;
  score: number;
  source: MatchSource;
}

/* ── Drogas ── */
export type DrugMode = "bolus" | "infusion" | "fixed";

export interface Drug {
  id: string;
  name: string;
  enabled: boolean;
  mode: DrugMode;
  dosePerKg?: number;       // mg/kg (bolus/infusion)
  doseTotal?: number;        // mg fixo
  concentration: number;     // mg/mL
  vialVolume: number;        // mL por frasco
  vialPrice: number;         // R$/frasco
  match?: MatchResult;
  /** Calculados */
  doseMg?: number;
  volumeMl?: number;
  vials?: number;
  cost?: number;
}

/* ── Insumos anestésicos ── */
export interface Supply {
  id: string;
  name: string;
  category: string;
  qty: number;
  unitPrice: number;
  match?: MatchResult;
}

/* ── Equipamentos anestésicos ── */
export interface AnestEquip {
  id: string;
  name: string;
  enabled: boolean;
  hourlyRate: number;
}

/* ── O₂ ── */
export interface O2Config {
  enabled: boolean;
  flowLPerMin: number;
  pricePerM3: number;
}

/* ── Materiais cirúrgicos ── */
export interface Material {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
  match?: MatchResult;
}

/* ── Equipe ── */
export interface TeamMember {
  id: string;
  role: string;
  qty: number;
  hourlyRate: number;
}

/* ── Tecnologia (energia) ── */
export type TechType = "continuous" | "cycle";

export interface Technology {
  id: string;
  name: string;
  watts: number;
  type: TechType;
  cycleHours?: number; // fixo p/ ciclo
  hours?: number;      // calculado p/ contínuo
  enabled: boolean;
}

/* ── Protocolo salvo ── */
export interface Protocol {
  id: string;
  name: string;
  type: AnesthesiaType;
  weightKg: number;
  durationH: number;
  drugs: Drug[];
  supplies: Supply[];
}

/* ── Estado global ── */
export interface AppState {
  step: number;

  /* Etapa 1 */
  narrative: string;
  procedureName: string;
  durationH: number;
  anesthesiaType: AnesthesiaType;

  /* Etapa 2 */
  technologies: Technology[];
  tarifaBase: number;
  bandeira: BandeiraTarifaria;

  /* Etapa 3 */
  team: TeamMember[];

  /* Etapa 4 */
  weightKg: number;
  drugs: Drug[];
  supplies: Supply[];
  anestEquips: AnestEquip[];
  o2: O2Config;
  protocols: Protocol[];

  /* Etapa 5 */
  materials: Material[];

  /* CSV */
  csvRows: CsvRow[];

  /* Etapas 6-8 */
  maintenancePct: number;
  marginPct: number;
  taxRate: number;

  /* UI */
  loading: boolean;
  error: string | null;

  /* API Key (por usuário, salva no localStorage) */
  apiKey: string;
}

/* ── Actions ── */
export type Action =
  | { type: "SET_STEP"; step: number }
  | { type: "SET_NARRATIVE"; narrative: string }
  | { type: "SET_EXTRACTION"; procedureName: string; durationH: number; anesthesiaType: AnesthesiaType; team: TeamMember[]; materials: Material[] }
  | { type: "SET_TECHNOLOGIES"; technologies: Technology[] }
  | { type: "SET_TARIFA"; tarifaBase: number }
  | { type: "SET_BANDEIRA"; bandeira: BandeiraTarifaria }
  | { type: "SET_TEAM"; team: TeamMember[] }
  | { type: "SET_WEIGHT"; weightKg: number }
  | { type: "SET_DURATION"; durationH: number }
  | { type: "SET_ANESTHESIA_TYPE"; anesthesiaType: AnesthesiaType }
  | { type: "SET_DRUGS"; drugs: Drug[] }
  | { type: "SET_SUPPLIES"; supplies: Supply[] }
  | { type: "SET_ANEST_EQUIPS"; equips: AnestEquip[] }
  | { type: "SET_O2"; o2: O2Config }
  | { type: "SET_MATERIALS"; materials: Material[] }
  | { type: "SET_CSV"; csvRows: CsvRow[] }
  | { type: "SET_PROTOCOLS"; protocols: Protocol[] }
  | { type: "SET_MAINTENANCE"; pct: number }
  | { type: "SET_MARGIN"; pct: number }
  | { type: "SET_TAX"; rate: number }
  | { type: "SET_LOADING"; loading: boolean }
  | { type: "SET_ERROR"; error: string | null }
  | { type: "SET_API_KEY"; apiKey: string };
