import type { Drug, Supply, AnesthesiaType } from "../state/types";
import { uid } from "../utils";

/* ═══════════════ DROGAS POR TIPO ═══════════════ */

function geralDrugs(): Drug[] {
  return [
    { id: uid(), name: "Propofol indução", enabled: true, mode: "bolus", dosePerKg: 2, concentration: 10, vialVolume: 20, vialPrice: 18 },
    { id: uid(), name: "Propofol manutenção", enabled: true, mode: "infusion", dosePerKg: 6, concentration: 10, vialVolume: 20, vialPrice: 18 },
    { id: uid(), name: "Fentanil", enabled: true, mode: "bolus", dosePerKg: 0.05, concentration: 0.05, vialVolume: 5, vialPrice: 5 },
    { id: uid(), name: "Rocurônio", enabled: true, mode: "bolus", dosePerKg: 0.6, concentration: 10, vialVolume: 5, vialPrice: 35 },
    { id: uid(), name: "Midazolam", enabled: false, mode: "bolus", dosePerKg: 0.05, concentration: 5, vialVolume: 3, vialPrice: 8 },
    { id: uid(), name: "Ondansetrona", enabled: true, mode: "fixed", doseTotal: 4, concentration: 2, vialVolume: 2, vialPrice: 4 },
    { id: uid(), name: "Dipirona", enabled: true, mode: "fixed", doseTotal: 2000, concentration: 500, vialVolume: 2, vialPrice: 3 },
    { id: uid(), name: "Dexametasona", enabled: true, mode: "fixed", doseTotal: 8, concentration: 4, vialVolume: 2.5, vialPrice: 5 },
    { id: uid(), name: "Atropina", enabled: false, mode: "fixed", doseTotal: 0.5, concentration: 0.25, vialVolume: 1, vialPrice: 3 },
    { id: uid(), name: "Efedrina", enabled: false, mode: "fixed", doseTotal: 10, concentration: 50, vialVolume: 1, vialPrice: 8 },
  ];
}

function raquiDrugs(): Drug[] {
  return [
    { id: uid(), name: "Bupivacaína hiperbárica", enabled: true, mode: "fixed", doseTotal: 15, concentration: 5, vialVolume: 4, vialPrice: 12 },
    { id: uid(), name: "Morfina IT", enabled: true, mode: "fixed", doseTotal: 0.1, concentration: 1, vialVolume: 1, vialPrice: 6 },
    { id: uid(), name: "Fentanil IT", enabled: false, mode: "fixed", doseTotal: 0.025, concentration: 0.05, vialVolume: 5, vialPrice: 5 },
    { id: uid(), name: "Midazolam sedação", enabled: false, mode: "bolus", dosePerKg: 0.05, concentration: 5, vialVolume: 3, vialPrice: 8 },
    { id: uid(), name: "Ondansetrona", enabled: true, mode: "fixed", doseTotal: 4, concentration: 2, vialVolume: 2, vialPrice: 4 },
    { id: uid(), name: "Dipirona", enabled: true, mode: "fixed", doseTotal: 2000, concentration: 500, vialVolume: 2, vialPrice: 3 },
    { id: uid(), name: "Dexametasona", enabled: true, mode: "fixed", doseTotal: 8, concentration: 4, vialVolume: 2.5, vialPrice: 5 },
    { id: uid(), name: "Efedrina", enabled: false, mode: "fixed", doseTotal: 10, concentration: 50, vialVolume: 1, vialPrice: 8 },
    { id: uid(), name: "Atropina", enabled: false, mode: "fixed", doseTotal: 0.5, concentration: 0.25, vialVolume: 1, vialPrice: 3 },
  ];
}

function sedacaoDrugs(): Drug[] {
  return [
    { id: uid(), name: "Propofol", enabled: true, mode: "infusion", dosePerKg: 4, concentration: 10, vialVolume: 20, vialPrice: 18 },
    { id: uid(), name: "Midazolam", enabled: true, mode: "bolus", dosePerKg: 0.05, concentration: 5, vialVolume: 3, vialPrice: 8 },
    { id: uid(), name: "Fentanil", enabled: true, mode: "bolus", dosePerKg: 0.05, concentration: 0.05, vialVolume: 5, vialPrice: 5 },
    { id: uid(), name: "Ondansetrona", enabled: true, mode: "fixed", doseTotal: 4, concentration: 2, vialVolume: 2, vialPrice: 4 },
    { id: uid(), name: "Dipirona", enabled: true, mode: "fixed", doseTotal: 2000, concentration: 500, vialVolume: 2, vialPrice: 3 },
  ];
}

export function buildDrugKit(type: AnesthesiaType): Drug[] {
  switch (type) {
    case "geral": return geralDrugs();
    case "raqui": return raquiDrugs();
    case "sedacao": return sedacaoDrugs();
  }
}

/* ═══════════════ INSUMOS POR TIPO ═══════════════ */

function scaleByDuration(base: number, durationH: number): number {
  // Escala de fluidos por hora: base p/ 1h, +1 cada 2h adicionais
  return base + Math.floor(Math.max(0, durationH - 1) / 2);
}

function geralSupplies(durationH: number): Supply[] {
  return [
    /* Acesso */
    { id: uid(), name: "Jelco 18G", category: "Acesso", qty: 2, unitPrice: 3.5 },
    { id: uid(), name: "Jelco 20G", category: "Acesso", qty: 1, unitPrice: 3.5 },
    { id: uid(), name: "Scalp 21G", category: "Acesso", qty: 1, unitPrice: 1.5 },
    { id: uid(), name: "Scalp 23G", category: "Acesso", qty: 1, unitPrice: 1.5 },
    { id: uid(), name: "Equipo macrogotas", category: "Acesso", qty: 1, unitPrice: 4 },
    { id: uid(), name: "Equipo microgotas", category: "Acesso", qty: 1, unitPrice: 5 },
    { id: uid(), name: "Torneirinha 3 vias", category: "Acesso", qty: 2, unitPrice: 3 },
    { id: uid(), name: "Extensão de equipo", category: "Acesso", qty: 1, unitPrice: 3 },
    /* Fluidos */
    { id: uid(), name: "SF 0,9% 500mL", category: "Fluidos", qty: scaleByDuration(2, durationH), unitPrice: 6 },
    { id: uid(), name: "Ringer Lactato 500mL", category: "Fluidos", qty: scaleByDuration(1, durationH), unitPrice: 7 },
    /* Diluição */
    { id: uid(), name: "Água destilada 10mL", category: "Diluição", qty: 5, unitPrice: 1.5 },
    /* Seringas */
    { id: uid(), name: "Seringa 20mL", category: "Seringas", qty: 3, unitPrice: 1.5 },
    { id: uid(), name: "Seringa 10mL", category: "Seringas", qty: 3, unitPrice: 1 },
    { id: uid(), name: "Seringa 5mL", category: "Seringas", qty: 3, unitPrice: 0.8 },
    { id: uid(), name: "Seringa 3mL", category: "Seringas", qty: 2, unitPrice: 0.7 },
    { id: uid(), name: "Seringa 1mL insulina", category: "Seringas", qty: 1, unitPrice: 1 },
    /* Agulhas */
    { id: uid(), name: "Agulha 40x12", category: "Agulhas", qty: 5, unitPrice: 0.3 },
    { id: uid(), name: "Agulha 25x7", category: "Agulhas", qty: 3, unitPrice: 0.25 },
    /* Via aérea */
    { id: uid(), name: "Tubo endotraqueal c/ cuff 7.5", category: "Via aérea", qty: 1, unitPrice: 15 },
    { id: uid(), name: "Guia para tubo", category: "Via aérea", qty: 1, unitPrice: 8 },
    { id: uid(), name: "Guedel nº3", category: "Via aérea", qty: 1, unitPrice: 5 },
    { id: uid(), name: "Filtro HME", category: "Via aérea", qty: 1, unitPrice: 12 },
    { id: uid(), name: "Circuito descartável", category: "Via aérea", qty: 1, unitPrice: 20 },
    { id: uid(), name: "Máscara facial", category: "Via aérea", qty: 1, unitPrice: 8 },
    /* Aspiração */
    { id: uid(), name: "Sonda aspiração nº14", category: "Aspiração", qty: 2, unitPrice: 2.5 },
    /* Fixação */
    { id: uid(), name: "Micropore rolo", category: "Fixação", qty: 1, unitPrice: 6 },
    /* Geral */
    { id: uid(), name: "Gaze pct c/ 10", category: "Geral", qty: 2, unitPrice: 3 },
    { id: uid(), name: "Luva estéril 7.5", category: "Geral", qty: 2, unitPrice: 5 },
    { id: uid(), name: "Luva procedimento par", category: "Geral", qty: 4, unitPrice: 0.8 },
    /* Monitor */
    { id: uid(), name: "Eletrodo ECG", category: "Monitor", qty: 5, unitPrice: 0.5 },
    { id: uid(), name: "Sensor SpO2 descartável", category: "Monitor", qty: 1, unitPrice: 15 },
    { id: uid(), name: "Manguito PANI", category: "Monitor", qty: 1, unitPrice: 12 },
  ];
}

function raquiSupplies(durationH: number): Supply[] {
  return [
    /* Acesso */
    { id: uid(), name: "Jelco 18G", category: "Acesso", qty: 2, unitPrice: 3.5 },
    { id: uid(), name: "Jelco 20G", category: "Acesso", qty: 1, unitPrice: 3.5 },
    { id: uid(), name: "Scalp 23G", category: "Acesso", qty: 1, unitPrice: 1.5 },
    { id: uid(), name: "Equipo macrogotas", category: "Acesso", qty: 1, unitPrice: 4 },
    { id: uid(), name: "Torneirinha 3 vias", category: "Acesso", qty: 1, unitPrice: 3 },
    { id: uid(), name: "Extensão de equipo", category: "Acesso", qty: 1, unitPrice: 3 },
    /* Raqui específico */
    { id: uid(), name: "Kit raquianestesia (agulha 25G)", category: "Raqui", qty: 1, unitPrice: 35 },
    /* Fluidos */
    { id: uid(), name: "SF 0,9% 500mL", category: "Fluidos", qty: scaleByDuration(2, durationH), unitPrice: 6 },
    { id: uid(), name: "Ringer Lactato 500mL", category: "Fluidos", qty: scaleByDuration(1, durationH), unitPrice: 7 },
    /* Diluição */
    { id: uid(), name: "Água destilada 10mL", category: "Diluição", qty: 3, unitPrice: 1.5 },
    /* Seringas */
    { id: uid(), name: "Seringa 20mL", category: "Seringas", qty: 2, unitPrice: 1.5 },
    { id: uid(), name: "Seringa 10mL", category: "Seringas", qty: 2, unitPrice: 1 },
    { id: uid(), name: "Seringa 5mL", category: "Seringas", qty: 3, unitPrice: 0.8 },
    { id: uid(), name: "Seringa 3mL", category: "Seringas", qty: 2, unitPrice: 0.7 },
    /* Agulhas */
    { id: uid(), name: "Agulha 40x12", category: "Agulhas", qty: 3, unitPrice: 0.3 },
    { id: uid(), name: "Agulha 25x7", category: "Agulhas", qty: 2, unitPrice: 0.25 },
    /* Aspiração */
    { id: uid(), name: "Sonda aspiração nº14", category: "Aspiração", qty: 1, unitPrice: 2.5 },
    /* Fixação */
    { id: uid(), name: "Micropore rolo", category: "Fixação", qty: 1, unitPrice: 6 },
    /* Geral */
    { id: uid(), name: "Gaze pct c/ 10", category: "Geral", qty: 2, unitPrice: 3 },
    { id: uid(), name: "Luva estéril 7.5", category: "Geral", qty: 2, unitPrice: 5 },
    { id: uid(), name: "Luva procedimento par", category: "Geral", qty: 4, unitPrice: 0.8 },
    /* Monitor */
    { id: uid(), name: "Eletrodo ECG", category: "Monitor", qty: 5, unitPrice: 0.5 },
    { id: uid(), name: "Sensor SpO2 descartável", category: "Monitor", qty: 1, unitPrice: 15 },
    { id: uid(), name: "Manguito PANI", category: "Monitor", qty: 1, unitPrice: 12 },
  ];
}

function sedacaoSupplies(durationH: number): Supply[] {
  return [
    /* Acesso */
    { id: uid(), name: "Jelco 20G", category: "Acesso", qty: 1, unitPrice: 3.5 },
    { id: uid(), name: "Scalp 23G", category: "Acesso", qty: 1, unitPrice: 1.5 },
    { id: uid(), name: "Equipo microgotas", category: "Acesso", qty: 1, unitPrice: 5 },
    { id: uid(), name: "Torneirinha 3 vias", category: "Acesso", qty: 1, unitPrice: 3 },
    /* Fluidos */
    { id: uid(), name: "SF 0,9% 500mL", category: "Fluidos", qty: scaleByDuration(1, durationH), unitPrice: 6 },
    /* Diluição */
    { id: uid(), name: "Água destilada 10mL", category: "Diluição", qty: 3, unitPrice: 1.5 },
    /* Seringas */
    { id: uid(), name: "Seringa 20mL", category: "Seringas", qty: 2, unitPrice: 1.5 },
    { id: uid(), name: "Seringa 10mL", category: "Seringas", qty: 2, unitPrice: 1 },
    { id: uid(), name: "Seringa 5mL", category: "Seringas", qty: 2, unitPrice: 0.8 },
    { id: uid(), name: "Seringa 3mL", category: "Seringas", qty: 1, unitPrice: 0.7 },
    /* Agulhas */
    { id: uid(), name: "Agulha 40x12", category: "Agulhas", qty: 3, unitPrice: 0.3 },
    { id: uid(), name: "Agulha 25x7", category: "Agulhas", qty: 2, unitPrice: 0.25 },
    /* Geral */
    { id: uid(), name: "Gaze pct c/ 10", category: "Geral", qty: 1, unitPrice: 3 },
    { id: uid(), name: "Luva procedimento par", category: "Geral", qty: 2, unitPrice: 0.8 },
    /* Monitor */
    { id: uid(), name: "Eletrodo ECG", category: "Monitor", qty: 5, unitPrice: 0.5 },
    { id: uid(), name: "Sensor SpO2 descartável", category: "Monitor", qty: 1, unitPrice: 15 },
    { id: uid(), name: "Manguito PANI", category: "Monitor", qty: 1, unitPrice: 12 },
  ];
}

/** Materiais de apoio — comuns a todos os tipos de cirurgia */
function apoioSupplies(): Supply[] {
  return [
    { id: uid(), name: "Saco lixo infectante 30L", category: "Apoio", qty: 2, unitPrice: 1.5 },
    { id: uid(), name: "Saco lixo comum 30L", category: "Apoio", qty: 1, unitPrice: 0.8 },
    { id: uid(), name: "Saco hamper (roupa suja)", category: "Apoio", qty: 1, unitPrice: 2 },
    { id: uid(), name: "Campo cirúrgico estéril", category: "Apoio", qty: 4, unitPrice: 8 },
    { id: uid(), name: "Avental cirúrgico estéril", category: "Apoio", qty: 3, unitPrice: 12 },
    { id: uid(), name: "Touca descartável", category: "Apoio", qty: 6, unitPrice: 0.3 },
    { id: uid(), name: "Máscara cirúrgica", category: "Apoio", qty: 6, unitPrice: 0.5 },
    { id: uid(), name: "Propé descartável par", category: "Apoio", qty: 6, unitPrice: 0.4 },
    { id: uid(), name: "Óculos de proteção", category: "Apoio", qty: 3, unitPrice: 5 },
    { id: uid(), name: "Coletor perfurocortante 3L", category: "Apoio", qty: 1, unitPrice: 8 },
    { id: uid(), name: "Escova degermante PVPI", category: "Apoio", qty: 3, unitPrice: 4 },
    { id: uid(), name: "Compressa cirúrgica c/ fio", category: "Apoio", qty: 5, unitPrice: 3 },
    { id: uid(), name: "Bisturi descartável nº15", category: "Apoio", qty: 1, unitPrice: 3 },
    { id: uid(), name: "Fio de sutura Nylon 3-0", category: "Apoio", qty: 1, unitPrice: 8 },
    { id: uid(), name: "Clorexidina alcoólica 0,5%", category: "Apoio", qty: 1, unitPrice: 12 },
    { id: uid(), name: "Atadura de crepom 15cm", category: "Apoio", qty: 2, unitPrice: 2 },
    { id: uid(), name: "Esparadrapo 10cm x 4,5m", category: "Apoio", qty: 1, unitPrice: 8 },
    { id: uid(), name: "Curativo adesivo estéril", category: "Apoio", qty: 2, unitPrice: 1.5 },
  ];
}

export function buildSupplyKit(type: AnesthesiaType, durationH: number): Supply[] {
  const clinical = (() => {
    switch (type) {
      case "geral": return geralSupplies(durationH);
      case "raqui": return raquiSupplies(durationH);
      case "sedacao": return sedacaoSupplies(durationH);
    }
  })();
  return [...clinical, ...apoioSupplies()];
}

/** Constrói kit completo (drogas + insumos) para um tipo de anestesia */
export function buildAnestKit(type: AnesthesiaType, durationH: number) {
  return {
    drugs: buildDrugKit(type),
    supplies: buildSupplyKit(type, durationH),
  };
}
