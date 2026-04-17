# Calculadora Cirúrgica — Contexto Completo para Desenvolvimento

## Setup Rápido

```bash
npx create-next-app@latest calculadora-cirurgica --typescript --tailwind --app --src-dir
cd calculadora-cirurgica
npm install papaparse
npm install -D @types/papaparse
```

## Stack
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- PapaParse (CSV parsing)
- Anthropic API (Claude Sonnet 4 para extração NLP + conciliação IA + revisão)

## Variáveis de Ambiente (.env.local)
```
NEXT_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...  
```
> Nota: em produção, a chamada à Anthropic deve ser feita via API Route (server-side). Para dev/uso pessoal, chamada client-side é aceitável.

---

## O QUE É

Calculadora de precificação cirúrgica auditável em português do Brasil. O usuário descreve um procedimento cirúrgico em linguagem natural e o sistema:

1. Extrai via IA: nome do procedimento, materiais, quantidades, duração, tipo de anestesia, equipe
2. Monta kit anestésico completo automaticamente (drogas + insumos descartáveis) conforme tipo de anestesia + peso + duração
3. Importa CSV de fornecedor com preços
4. Concilia materiais/drogas/insumos com CSV por múltiplas camadas de matching
5. Valida matches com IA (rejeita absurdos como "Gaze ↔ Adalat")
6. Calcula preço final com: materiais + RH + energia + anestesia + manutenção + margem + alíquota fiscal (gross-up)
7. Gera auditoria completa de cada componente

---

## FLUXO DE 9 ETAPAS (stepper)

### Etapa 1 — Descrição do Procedimento
- Textarea livre em linguagem natural
- Botão "Extrair e avançar" → chama Claude Sonnet para parsear
- Extrai: procedureName, duration, anesthesia, team[], materials[]
- NÃO extrai tecnologias (pré-carregadas) nem materiais de anestesia (kit automático)

### Etapa 2 — Tecnologias da Sala
- 7 equipamentos pré-carregados:
  - Climatização 2x12000 BTU (2400W, contínuo)
  - Eletrocautério (300W, contínuo)
  - Autoclave 50L (3000W, ciclo ~45min fixo)
  - Sterrad (3000W, ciclo ~55min fixo)
  - Ultrassônico 20L (500W, ciclo ~30min fixo)
  - Foco LED (300W, contínuo)
  - Carro de anestesia (300W, contínuo)
- Contínuos recebem duração do procedimento automaticamente; ciclos têm horas fixas
- Tarifa COPEL: preço base kWh (default R$0,656) + seletor de bandeira tarifária (Verde/Amarela/Vermelha P1/P2/Escassez Hídrica) com adicional por bandeira
- Cálculo: (potência_W / 1000) × horas × tarifa_efetiva

### Etapa 3 — Equipe Operacional
- Extraída da narrativa
- Editável: cargo, quantidade, R$/hora
- Cálculo: qty × hourlyRate × duração

### Etapa 4 — Anestesia (ETAPA CRÍTICA)
Layout de cima pra baixo:

**A) Upload CSV no topo** — importa e aplica em drogas + insumos + materiais cirúrgicos de uma vez
- Botão "🧠 Revisar matches com IA" ao lado

**B) Protocolos salvos** — templates pré-carregados:
- Geral padrão 3h, Raqui ortopédica 2h, Sedação ambulatorial 1h
- Botão salvar protocolo customizado

**C) Seletor de tipo** — 3 botões: Anestesia Geral / Raquianestesia / Sedação
- Ao trocar, reconstrói kit completo (drogas + insumos)

**D) Peso (kg) + Duração (h)** — editáveis, rebuild automático do kit

**E) Tabela de Medicamentos (DROGAS)**
Colunas: ON/OFF | Droga | Dose | Concentração | Frasco | R$/frasco | **Referência CSV (autocomplete)** | mL calculado | Frascos (ceil) | Custo | 🔄 Refresh

Drogas por tipo:
- **Geral**: Propofol indução (2mg/kg bolus) + manutenção (6mg/kg/h infusão), Fentanil (3mcg/kg), Rocurônio (0.6mg/kg), Midazolam (0.05mg/kg, off), Ondansetrona (4mg fixo), Dipirona (2g fixo), Dexametasona (8mg fixo), Atropina (off), Efedrina (off)
- **Raqui**: Bupivacaína hiperbárica (15mg fixo), Morfina IT (0.1mg fixo), Fentanil IT (25mcg, off), Midazolam sedação (off), Ondansetrona, Dipirona, Dexametasona, Efedrina, Atropina
- **Sedação**: Propofol (4mg/kg/h), Midazolam (0.05mg/kg), Fentanil (1mcg/kg), Ondansetrona, Dipirona

Cálculo de drogas:
- Bolus: dose_mg = dosePerKg × peso; volume_mL = dose_mg / concentração
- Infusão: dose_mg = dosePerKg × peso × duração_h; volume_mL = dose_mg / concentração
- Fixo: dose_mg = doseTotal; volume_mL = dose_mg / concentração
- Frascos = Math.ceil(volume_mL / volume_frasco) — FRASCO ABERTO = FRASCO COBRADO
- Custo = frascos × preço_por_frasco

**F) O₂ medicinal** — toggle ON/OFF, fluxo L/min, cálculo: fluxo × duração_min / 1000 = m³ × R$22/m³

**G) Equipamentos anestésicos** — toggle cards: Ventilador, Monitor, Bomba infusão (variam por tipo)

**H) Tabela de Insumos Anestésicos** — agrupados por categoria
Colunas: Nome | Qtd | Preço unit. | Subtotal | **Referência CSV (autocomplete)** | 🔄 ✕

Categorias e itens por tipo (exemplo Geral):
- Acesso: Jelco 18G(2), 20G(1), Scalp 21G(1), 23G(1), Equipo macro(1), micro(1), Torneirinha 3v(2), Extensão(1)
- Fluidos: SF 0,9% 500mL (escala por hora), Ringer Lactato 500mL (escala por hora)
- Diluição: Água destilada 10mL (5)
- Seringas: 20mL(3), 10mL(3), 5mL(3), 3mL(2), 1mL insulina(1)
- Agulhas: 40x12(5), 25x7(3)
- Via aérea: Tubo endotraqueal c/cuff 7.5, Guia, Guedel nº3, Filtro HME, Circuito descartável, Máscara facial
- Aspiração: Sonda aspiração nº14(2)
- Fixação: Micropore rolo(1)
- Geral: Gaze pct c/10(2), Luva estéril 7.5(2), Luva procedimento par(4)
- Monitor: Eletrodo ECG(5), Sensor SpO2(1), Manguito PANI(1)

**I) Resumo automático** — barra escura: Drogas | Insumos | Gases | Equip | TOTAL ANESTESIA

### Etapa 5 — Materiais Cirúrgicos
- Vindos da narrativa (etapa 1)
- Mesma estrutura: nome, qtd, preço, subtotal, **Referência CSV (autocomplete)**, 🔄, ✕
- Upload CSV, busca web (fallback), badges de status

### Etapas 6/7/8 — Manutenção / Margem / Alíquota
- maintenancePct (default 5%): custo_com_manut = custo_base × (1 + %)
- marginPct (default 30%): preco_antes_imp = com_manut × (1 + %)
- taxRate (default 19%): preco_final = antes_imp / (1 - alíquota) ← GROSS-UP

### Etapa 9 — Resultado Final
- Preço final destacado
- Cards: Materiais, RH, Energia, Anestesia, Custo Base
- Composição do preço linha a linha
- Auditoria completa: Drogas (com fonte CSV), Insumos anest., Materiais cirúrgicos, Equipe, Energia
- Botão salvar procedimento

---

## ENGINE DE MATCHING (3 CAMADAS)

### Camada 1 — Match textual local (instantâneo)
Ordem de prioridade:
1. Match exato (normalizado)
2. Inclusão textual (um contém o outro)
3. Sinônimos (tabela de ~50 grupos: princípios ativos + nomes comerciais + insumos)
4. Spec match (bonus por números compartilhados: calibre, volume)
5. Token overlap (≥45%)
6. Dice coefficient (≥35%)

**isCompatible()** — ANTES de qualquer score, rejeita:
- Medicamentos orais (comprimido/cápsula/sublingual) ↔ insumos descartáveis
- Fio nylon ↔ catgut/vicryl/prolene (e vice-versa)
- Calibres diferentes de fio (4/0 ≠ 5/0)
- Seringa ↔ agulha
- Luva estéril ↔ luva procedimento
- Bidirecional (checa ambos os lados)

**Para DROGAS** — match exclusivamente por princípio ativo:
- Extrai primeiro token ≥4 chars do nome da droga
- Busca nos sinônimos se algum item do CSV pertence ao mesmo grupo
- Token deve matchar como token inteiro, não substring parcial
- SEM fallback por Dice/overlap (evita Adalat ↔ Propofol)

### Camada 2 — Conciliação IA (automática pós-CSV)
- Roda automaticamente após importar CSV
- Envia pendentes + matches existentes pra Claude
- Claude faz dupla função: concilia pendentes + valida matches existentes
- Se match é absurdo → REJEITA (desfaz, volta pra "Pendente")
- Se pendente tem correspondente → aplica

### Camada 3 — Revisão manual com IA (botão "🧠 Revisar matches")
- Usuário clica quando quiser
- Envia TODOS os pares pro Claude como farmacêutico revisor
- Cada par: ✅ ok / ⚠️ duvidoso / ❌ errado
- Errados são desfeitos automaticamente
- Alert com resumo

### Preço unitário de caixa
- extractBoxQty() detecta "cx c/5", "10amp", "25 frascos", etc no nome do item CSV
- Divide preço total pelo número de unidades
- unitPriceFromCsv() retorna preço por ampola/unidade

### Validação de preço (insumos)
- Tabela de ranges máximos por categoria (jelco max R$6, seringa max R$3, agulha max R$1, etc)
- Se preço > 3× máximo → tenta dividir por divisores comuns de caixa (100/50/25/20/10)
- Se nenhuma divisão encaixa → rejeita

---

## COMPONENTE CsvPicker (autocomplete)
- Usado em: drogas, insumos anestésicos, materiais cirúrgicos
- Estado fechado: mostra nome do match + badge (Auto/Aprox/Manual/Web/Pendente)
- Clica → abre input de busca
- Filtra itens do CSV em tempo real
- Dropdown mostra: nome + preço unitário (÷ quantidade caixa se aplicável)
- Seleciona → aplica preço + referência

---

## DADOS PERSISTENTES (sessão)
- Procedimentos salvos (nome, data, snapshot completo)
- Protocolos anestésicos salvos (nome, tipo, peso, duração)

---

## REGRAS CRÍTICAS
1. O que aparece na interface É o que entra no cálculo — sem snapshots desconectados
2. CSV é fonte prioritária de preço; IA concilia pendentes dentro do CSV; web é último recurso
3. Quantidade do procedimento NUNCA é substituída pela quantidade do CSV
4. Frasco aberto = frasco cobrado (Math.ceil sempre)
5. Recálculo imediato ao mudar qualquer valor
6. Tudo em português do Brasil
7. Interface limpa, minimalista, profissional

---

## ESTRUTURA DE ARQUIVOS SUGERIDA

```
src/
├── app/
│   ├── page.tsx                    # Entry point
│   └── layout.tsx
├── components/
│   ├── Stepper.tsx
│   ├── SummaryBar.tsx
│   ├── Nav.tsx
│   ├── Badge.tsx
│   ├── Toggle.tsx
│   ├── CsvPicker.tsx              # Autocomplete de CSV reutilizável
│   ├── steps/
│   │   ├── Step0Procedure.tsx
│   │   ├── Step1Technologies.tsx
│   │   ├── Step2Team.tsx
│   │   ├── Step3Anesthesia.tsx    # A maior e mais complexa
│   │   ├── Step4Materials.tsx
│   │   ├── Step5to7NumericSteps.tsx
│   │   └── Step8Result.tsx
│   └── anesthesia/
│       ├── DrugTable.tsx
│       ├── SupplyTable.tsx
│       ├── EquipmentCards.tsx
│       ├── O2Section.tsx
│       └── ProtocolBar.tsx
├── lib/
│   ├── matching/
│   │   ├── synonyms.ts           # Tabela de sinônimos (~50 grupos)
│   │   ├── compatibility.ts      # isCompatible() + EXCLUSIVE_GROUPS
│   │   ├── matchItems.ts         # Match textual para insumos/materiais
│   │   ├── matchDrugs.ts         # Match restritivo por princípio ativo
│   │   ├── priceValidation.ts    # validatePrice() + PRICE_RANGES
│   │   └── boxQty.ts             # extractBoxQty() + unitPriceFromCsv()
│   ├── anesthesia/
│   │   ├── kits.ts               # buildAnestKit() — drogas + insumos por tipo
│   │   ├── drugCalc.ts           # calcDrug() — bolus/infusion/fixed
│   │   └── defaults.ts           # ANEST_EQUIP, O2 defaults, PROTOCOLS
│   ├── energy/
│   │   ├── techs.ts              # DEFAULT_TECHS
│   │   └── tariffs.ts            # BANDEIRAS COPEL
│   ├── ai/
│   │   ├── extract.ts            # Extração NLP da narrativa
│   │   ├── reconcile.ts          # aiReconcile() — concilia + valida
│   │   ├── review.ts             # aiReview() — revisão manual
│   │   └── webSearch.ts          # Busca web de preços (fallback)
│   ├── csv/
│   │   └── parser.ts             # PapaParse + parseRows()
│   ├── state/
│   │   ├── reducer.ts            # Reducer principal
│   │   ├── initialState.ts
│   │   └── types.ts              # TypeScript interfaces
│   └── utils.ts                  # fmt(), pct(), norm(), diceCoeff()
└── styles/
    └── globals.css
```

---

## COMO RODAR

```bash
# Após o setup:
npm run dev
# Abrir http://localhost:3000
```

## PARA CLAUDE CODE

```bash
claude
# Dentro do Claude Code:
> Leia o arquivo PROMPT.md na raiz do projeto e implemente a Calculadora Cirúrgica completa seguindo as especificações. Comece pela estrutura de arquivos, depois implemente lib/ (utils, matching, anesthesia, energy, ai, csv, state), depois components/, depois a page.tsx principal. Use TypeScript strict, Tailwind CSS, e garanta que tudo compila sem erros.
```