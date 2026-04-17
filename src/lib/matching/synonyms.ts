/**
 * Tabela de sinônimos — ~50 grupos
 * Cada grupo reúne princípios ativos + nomes comerciais + variações
 */
export const SYNONYM_GROUPS: string[][] = [
  /* Anestésicos / Indutores */
  ["propofol", "diprivan", "propovan"],
  ["midazolam", "dormonid", "dormire"],
  ["etomidato", "hypnomidate"],
  ["ketamina", "cetamina", "ketalar"],

  /* Opioides */
  ["fentanil", "fentanila", "fentanyl", "fentanil citrato"],
  ["morfina", "dimorf", "sulfato de morfina"],
  ["remifentanil", "ultiva"],
  ["tramadol", "tramal"],
  ["metadona"],

  /* Bloqueadores neuromusculares */
  ["rocuronio", "esmeron", "rocuronio brometo"],
  ["succinilcolina", "suxametonio", "quelicin"],
  ["atracurio", "tracrium"],
  ["cisatracurio", "nimbium"],

  /* Anticolinérgicos / Simpatomiméticos */
  ["atropina", "sulfato de atropina"],
  ["efedrina", "cloridrato de efedrina"],
  ["neostigmina", "prostigmine"],
  ["sugamadex", "bridion"],

  /* Antieméticos */
  ["ondansetrona", "zofran", "vonau"],
  ["metoclopramida", "plasil"],
  ["bromoprida", "digesan"],

  /* Anti-inflamatórios / Analgésicos */
  ["dipirona", "metamizol", "novalgina", "analgin"],
  ["dexametasona", "decadron"],
  ["cetoprofeno", "profenid"],
  ["cetorolaco", "toragesic"],
  ["paracetamol", "acetaminofeno", "tylenol"],
  ["tenoxicam", "tilatil"],
  ["diclofenaco", "voltaren"],

  /* Anestésicos locais */
  ["bupivacaina", "bupivacaina hiperbarica", "marcaina", "neocaina"],
  ["lidocaina", "xilocaina", "xylocaina"],
  ["ropivacaina", "naropin"],
  ["levobupivacaina", "novabupi"],

  /* Vasopressores */
  ["noradrenalina", "norepinefrina"],
  ["adrenalina", "epinefrina"],
  ["fenilefrina", "etilefrina"],

  /* Cardiovascular */
  ["esmolol", "brevibloc"],
  ["nitroglicerina", "tridil"],
  ["nitroprussiato", "nipride"],

  /* Fluidos */
  ["soro fisiologico", "sf 0,9%", "sf 09", "nacl 0,9%", "solucao salina", "cloreto de sodio 0,9%"],
  ["ringer lactato", "ringer", "solucao de ringer"],
  ["agua destilada", "agua para injecao", "h2o destilada"],

  /* Insumos - Acessos venosos */
  ["jelco", "cateter venoso periferico", "abocath"],
  ["scalp", "butterfly", "agulha escalpe"],
  ["equipo", "equipo de soro"],

  /* Insumos - Via aérea */
  ["tubo endotraqueal", "tubo orotraqueal", "tot", "canuala endotraqueal"],
  ["mascara laringea", "lma", "dispositivo supraglotico"],
  ["guedel", "canula orofaringea", "canula de guedel"],

  /* Insumos - Seringas */
  ["seringa", "seringa descartavel"],
  ["agulha", "agulha descartavel", "agulha hipodermica"],

  /* Insumos - Gerais */
  ["gaze", "compressa de gaze", "gaze esteril"],
  ["micropore", "fita micropore", "fita adesiva"],
  ["luva esteril", "luva cirurgica"],
  ["luva procedimento", "luva de procedimento", "luva latex"],
  ["eletrodo", "eletrodo ecg", "eletrodo cardiaco"],
];

/** Mapa inverso: token normalizado → índice do grupo */
const _groupIndex = new Map<string, number>();

SYNONYM_GROUPS.forEach((group, gi) => {
  group.forEach((term) => {
    const key = term.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    _groupIndex.set(key, gi);
  });
});

/** Retorna o índice do grupo de sinônimos que contém o termo, ou -1 */
export function findSynonymGroup(term: string): number {
  const key = term.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  // Busca exata
  if (_groupIndex.has(key)) return _groupIndex.get(key)!;
  // Busca por inclusão
  for (const [groupKey, gi] of _groupIndex) {
    if (key.includes(groupKey) || groupKey.includes(key)) return gi;
  }
  return -1;
}

/** Verifica se dois termos pertencem ao mesmo grupo de sinônimos */
export function areSynonyms(a: string, b: string): boolean {
  const ga = findSynonymGroup(a);
  const gb = findSynonymGroup(b);
  return ga >= 0 && ga === gb;
}
