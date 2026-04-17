"use client";

import { useState, useEffect, useRef } from "react";
import type { AppState, Action } from "@/lib/state/types";
import { fmt, pct } from "@/lib/utils";
import { energyCost } from "@/lib/energy/tariffs";
import { techHours } from "@/lib/energy/techs";

interface SavedProcedure {
  name: string;
  date: string;
  precoFinal: number;
  snapshot: AppState;
}

interface Props {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

export function Step8Result({ state, dispatch }: Props) {
  const {
    procedureName, durationH, anesthesiaType, weightKg,
    team, technologies, tarifaBase, bandeira,
    drugs, supplies, anestEquips, o2,
    materials, maintenancePct, marginPct, taxRate,
  } = state;

  const [savedList, setSavedList] = useState<SavedProcedure[]>([]);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSavedList(JSON.parse(localStorage.getItem("procedures") || "[]"));
  }, []);

  /* ── Cálculos ── */
  const totalMaterials = materials.reduce((s, m) => s + m.qty * (m.match?.unitPrice ?? m.unitPrice), 0);
  const totalRH = team.reduce((s, m) => s + m.qty * m.hourlyRate * durationH, 0);
  const totalEnergy = technologies
    .filter((t) => t.enabled)
    .reduce((s, t) => s + energyCost(t.watts, techHours(t), tarifaBase, bandeira), 0);
  const totalDrugs = drugs.filter((d) => d.enabled).reduce((s, d) => s + (d.cost ?? 0), 0);
  const totalSupplies = supplies.reduce((s, it) => s + it.qty * (it.match?.unitPrice ?? it.unitPrice), 0);
  const o2Cost = o2.enabled ? ((o2.flowLPerMin * durationH * 60) / 1000) * o2.pricePerM3 : 0;
  const totalEquipAnest = anestEquips.filter((e) => e.enabled).reduce((s, e) => s + e.hourlyRate * durationH, 0);
  const totalAnesthesia = totalDrugs + totalSupplies + o2Cost + totalEquipAnest;

  const custoBase = totalMaterials + totalRH + totalEnergy + totalAnesthesia;
  const comManut = custoBase * (1 + maintenancePct);
  const antesImp = comManut * (1 + marginPct);
  const precoFinal = antesImp / (1 - taxRate);

  /* ── Salvar ── */
  function saveProcedure() {
    const entry: SavedProcedure = {
      name: procedureName || "Procedimento sem nome",
      date: new Date().toISOString(),
      precoFinal,
      snapshot: state,
    };
    const saved = [...savedList, entry];
    localStorage.setItem("procedures", JSON.stringify(saved));
    setSavedList(saved);
    alert(`"${entry.name}" salvo com sucesso!`);
  }

  /* ── Carregar salvo (restaura estado completo) ── */
  function loadSaved(p: SavedProcedure) {
    const s = p.snapshot;
    dispatch({ type: "SET_EXTRACTION", procedureName: s.procedureName, durationH: s.durationH, anesthesiaType: s.anesthesiaType, team: s.team, materials: s.materials });
    dispatch({ type: "SET_TECHNOLOGIES", technologies: s.technologies });
    dispatch({ type: "SET_TARIFA", tarifaBase: s.tarifaBase });
    dispatch({ type: "SET_BANDEIRA", bandeira: s.bandeira });
    dispatch({ type: "SET_WEIGHT", weightKg: s.weightKg });
    dispatch({ type: "SET_DRUGS", drugs: s.drugs });
    dispatch({ type: "SET_SUPPLIES", supplies: s.supplies });
    dispatch({ type: "SET_ANEST_EQUIPS", equips: s.anestEquips });
    dispatch({ type: "SET_O2", o2: s.o2 });
    dispatch({ type: "SET_CSV", csvRows: s.csvRows });
    dispatch({ type: "SET_MAINTENANCE", pct: s.maintenancePct });
    dispatch({ type: "SET_MARGIN", pct: s.marginPct });
    dispatch({ type: "SET_TAX", rate: s.taxRate });
    dispatch({ type: "SET_STEP", step: 0 });
  }

  function deleteSaved(idx: number) {
    const saved = savedList.filter((_, i) => i !== idx);
    localStorage.setItem("procedures", JSON.stringify(saved));
    setSavedList(saved);
  }

  /* ── Exportar PDF ── */
  function exportPdf() {
    const content = printRef.current;
    if (!content) return;

    const win = window.open("", "_blank");
    if (!win) return;

    win.document.write(`<!DOCTYPE html><html lang="pt-BR"><head>
      <meta charset="UTF-8">
      <title>${procedureName || "Procedimento"} — Calculadora Cirúrgica</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; font-size: 11px; color: #222; padding: 20px; }
        h1 { font-size: 18px; margin-bottom: 4px; }
        h2 { font-size: 13px; margin: 16px 0 6px; border-bottom: 1px solid #ccc; padding-bottom: 3px; }
        .header { text-align: center; margin-bottom: 16px; border-bottom: 2px solid #2563eb; padding-bottom: 10px; }
        .header .price { font-size: 28px; font-weight: bold; color: #2563eb; }
        .header .meta { font-size: 10px; color: #666; margin-top: 4px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        th { background: #f3f4f6; text-align: left; font-size: 10px; padding: 4px 6px; border-bottom: 1px solid #ccc; }
        td { padding: 3px 6px; border-bottom: 1px solid #eee; }
        .right { text-align: right; }
        .bold { font-weight: bold; }
        .row { display: flex; justify-content: space-between; padding: 3px 0; }
        .row.total { font-weight: bold; font-size: 13px; border-top: 2px solid #2563eb; padding-top: 6px; color: #2563eb; }
        .row.sub { background: #f9fafb; padding: 3px 6px; }
        .indent { padding-left: 20px; color: #666; font-size: 10px; }
        .footer { margin-top: 20px; text-align: center; font-size: 9px; color: #999; }
        @media print { body { padding: 10px; } }
      </style>
    </head><body>
      <div class="header">
        <h1>${procedureName || "Procedimento Cirúrgico"}</h1>
        <div class="price">${fmt(precoFinal)}</div>
        <div class="meta">${anesthesiaType.toUpperCase()} | ${weightKg}kg | ${durationH}h | ${new Date().toLocaleDateString("pt-BR")}</div>
      </div>

      <h2>Composição do Preço</h2>
      <div class="row"><span>Materiais cirúrgicos</span><span>${fmt(totalMaterials)}</span></div>
      <div class="row"><span>Recursos humanos</span><span>${fmt(totalRH)}</span></div>
      <div class="row"><span>Energia</span><span>${fmt(totalEnergy)}</span></div>
      <div class="row"><span>Anestesia total</span><span>${fmt(totalAnesthesia)}</span></div>
      <div class="row indent"><span>Drogas</span><span>${fmt(totalDrugs)}</span></div>
      <div class="row indent"><span>Insumos</span><span>${fmt(totalSupplies)}</span></div>
      <div class="row indent"><span>Gases (O₂)</span><span>${fmt(o2Cost)}</span></div>
      <div class="row indent"><span>Equipamentos</span><span>${fmt(totalEquipAnest)}</span></div>
      <div class="row sub bold"><span>CUSTO BASE</span><span>${fmt(custoBase)}</span></div>
      <div class="row"><span>+ Manutenção (${pct(maintenancePct)})</span><span>${fmt(comManut - custoBase)}</span></div>
      <div class="row sub bold"><span>Com manutenção</span><span>${fmt(comManut)}</span></div>
      <div class="row"><span>+ Margem (${pct(marginPct)})</span><span>${fmt(antesImp - comManut)}</span></div>
      <div class="row sub bold"><span>Antes de impostos</span><span>${fmt(antesImp)}</span></div>
      <div class="row"><span>+ Gross-up fiscal (${pct(taxRate)})</span><span>${fmt(precoFinal - antesImp)}</span></div>
      <div class="row total"><span>PREÇO FINAL</span><span>${fmt(precoFinal)}</span></div>

      <h2>Drogas Anestésicas</h2>
      <table>
        <thead><tr><th>Droga</th><th class="right">Dose</th><th class="right">Volume</th><th class="right">Frascos</th><th class="right">Custo</th><th>Fonte</th></tr></thead>
        <tbody>${drugs.filter(d => d.enabled).map(d => `
          <tr><td>${d.name}</td><td class="right">${(d.doseMg ?? 0).toFixed(1)}mg</td><td class="right">${(d.volumeMl ?? 0).toFixed(1)}mL</td><td class="right">${d.vials}</td><td class="right">${fmt(d.cost ?? 0)}</td><td>${d.match ? d.match.csvName : "Manual"}</td></tr>
        `).join("")}</tbody>
      </table>

      <h2>Insumos Anestésicos</h2>
      <table>
        <thead><tr><th>Insumo</th><th class="right">Qtd</th><th class="right">R$/un.</th><th class="right">Subtotal</th><th>Fonte</th></tr></thead>
        <tbody>${supplies.map(s => {
          const p = s.match?.unitPrice ?? s.unitPrice;
          return `<tr><td>${s.name}</td><td class="right">${s.qty}</td><td class="right">${fmt(p)}</td><td class="right">${fmt(s.qty * p)}</td><td>${s.match ? s.match.csvName : "Manual"}</td></tr>`;
        }).join("")}</tbody>
      </table>

      <h2>Materiais Cirúrgicos</h2>
      <table>
        <thead><tr><th>Material</th><th class="right">Qtd</th><th class="right">R$/un.</th><th class="right">Subtotal</th><th>Fonte</th></tr></thead>
        <tbody>${materials.map(m => {
          const p = m.match?.unitPrice ?? m.unitPrice;
          return `<tr><td>${m.name}</td><td class="right">${m.qty}</td><td class="right">${fmt(p)}</td><td class="right">${fmt(m.qty * p)}</td><td>${m.match ? m.match.csvName : "Manual"}</td></tr>`;
        }).join("")}</tbody>
      </table>

      <h2>Equipe Operacional</h2>
      <table>
        <thead><tr><th>Cargo</th><th class="right">Qtd</th><th class="right">R$/h</th><th class="right">Horas</th><th class="right">Subtotal</th></tr></thead>
        <tbody>${team.map(m => `
          <tr><td>${m.role}</td><td class="right">${m.qty}</td><td class="right">${fmt(m.hourlyRate)}</td><td class="right">${durationH}h</td><td class="right">${fmt(m.qty * m.hourlyRate * durationH)}</td></tr>
        `).join("")}</tbody>
      </table>

      <h2>Energia</h2>
      <table>
        <thead><tr><th>Equipamento</th><th class="right">Potência</th><th class="right">Horas</th><th class="right">Custo</th></tr></thead>
        <tbody>${technologies.filter(t => t.enabled).map(t => {
          const h = techHours(t);
          const c = energyCost(t.watts, h, tarifaBase, bandeira);
          return `<tr><td>${t.name}</td><td class="right">${t.watts}W</td><td class="right">${h.toFixed(2)}h</td><td class="right">${fmt(c)}</td></tr>`;
        }).join("")}</tbody>
      </table>

      <div class="footer">Gerado pela Calculadora Cirúrgica em ${new Date().toLocaleString("pt-BR")}</div>
    </body></html>`);

    win.document.close();
    setTimeout(() => win.print(), 500);
  }

  return (
    <div className="space-y-6" ref={printRef}>
      <h2 className="text-lg font-semibold">Etapa 9 — Resultado Final</h2>

      {/* Nome editável */}
      <div className="flex items-center gap-3">
        <label className="text-sm text-gray-500">Procedimento:</label>
        <input
          value={procedureName}
          onChange={(e) => dispatch({ type: "SET_EXTRACTION", procedureName: e.target.value, durationH, anesthesiaType, team, materials })}
          placeholder="Nome do procedimento"
          className="flex-1 border rounded-lg px-3 py-2 text-sm font-medium"
        />
      </div>

      {/* Preço destaque */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white text-center">
        <p className="text-sm opacity-80 mb-1">{procedureName || "Procedimento"}</p>
        <p className="text-4xl font-bold">{fmt(precoFinal)}</p>
        <p className="text-xs opacity-60 mt-2">
          {anesthesiaType.toUpperCase()} | {weightKg}kg | {durationH}h
        </p>
      </div>

      {/* Cards resumo */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: "Materiais", value: totalMaterials },
          { label: "RH (Equipe)", value: totalRH },
          { label: "Energia", value: totalEnergy },
          { label: "Anestesia", value: totalAnesthesia },
          { label: "Custo Base", value: custoBase },
        ].map((c) => (
          <div key={c.label} className="bg-gray-50 rounded-lg p-3 text-center border">
            <p className="text-xs text-gray-500 mb-1">{c.label}</p>
            <p className="text-sm font-bold">{fmt(c.value)}</p>
          </div>
        ))}
      </div>

      {/* Composição do preço */}
      <div className="bg-white border rounded-lg overflow-hidden">
        <h3 className="bg-gray-50 px-4 py-2 text-sm font-semibold border-b">Composição do Preço</h3>
        <div className="divide-y text-sm">
          <Row label="Materiais cirúrgicos" value={totalMaterials} />
          <Row label="Recursos humanos" value={totalRH} />
          <Row label="Energia" value={totalEnergy} />
          <Row label="Anestesia total" value={totalAnesthesia} sub />
          <Row label="  Drogas" value={totalDrugs} indent />
          <Row label="  Insumos" value={totalSupplies} indent />
          <Row label="  Gases (O₂)" value={o2Cost} indent />
          <Row label="  Equipamentos" value={totalEquipAnest} indent />
          <Row label="CUSTO BASE" value={custoBase} bold />
          <Row label={`+ Manutenção (${pct(maintenancePct)})`} value={comManut - custoBase} />
          <Row label="Com manutenção" value={comManut} bold />
          <Row label={`+ Margem (${pct(marginPct)})`} value={antesImp - comManut} />
          <Row label="Antes de impostos" value={antesImp} bold />
          <Row label={`+ Gross-up fiscal (${pct(taxRate)})`} value={precoFinal - antesImp} />
          <div className="flex justify-between px-4 py-3 bg-blue-50 font-bold text-blue-800">
            <span>PREÇO FINAL</span>
            <span>{fmt(precoFinal)}</span>
          </div>
        </div>
      </div>

      {/* Auditoria: Drogas */}
      <Audit title="Drogas Anestésicas">
        {drugs.filter((d) => d.enabled).map((d) => (
          <tr key={d.id} className="border-b border-gray-50 text-xs">
            <td className="py-1 px-2">{d.name}</td>
            <td className="py-1 px-2 text-right">{(d.doseMg ?? 0).toFixed(1)}mg</td>
            <td className="py-1 px-2 text-right">{(d.volumeMl ?? 0).toFixed(1)}mL</td>
            <td className="py-1 px-2 text-right">{d.vials} fr.</td>
            <td className="py-1 px-2 text-right">{fmt(d.cost ?? 0)}</td>
            <td className="py-1 px-2 text-gray-400 text-[10px]">
              {d.match ? `CSV: ${d.match.csvName}` : "Preço manual"}
            </td>
          </tr>
        ))}
      </Audit>

      {/* Auditoria: Insumos */}
      <Audit title="Insumos Anestésicos">
        {supplies.map((s) => {
          const price = s.match?.unitPrice ?? s.unitPrice;
          return (
            <tr key={s.id} className="border-b border-gray-50 text-xs">
              <td className="py-1 px-2">{s.name}</td>
              <td className="py-1 px-2 text-right">{s.qty}</td>
              <td className="py-1 px-2 text-right">{fmt(price)}</td>
              <td className="py-1 px-2 text-right">{fmt(s.qty * price)}</td>
              <td className="py-1 px-2 text-gray-400 text-[10px]">
                {s.match ? `CSV: ${s.match.csvName}` : "Preço manual"}
              </td>
            </tr>
          );
        })}
      </Audit>

      {/* Auditoria: Materiais */}
      <Audit title="Materiais Cirúrgicos">
        {materials.map((m) => {
          const price = m.match?.unitPrice ?? m.unitPrice;
          return (
            <tr key={m.id} className="border-b border-gray-50 text-xs">
              <td className="py-1 px-2">{m.name}</td>
              <td className="py-1 px-2 text-right">{m.qty}</td>
              <td className="py-1 px-2 text-right">{fmt(price)}</td>
              <td className="py-1 px-2 text-right">{fmt(m.qty * price)}</td>
              <td className="py-1 px-2 text-gray-400 text-[10px]">
                {m.match ? `CSV: ${m.match.csvName}` : "Preço manual"}
              </td>
            </tr>
          );
        })}
      </Audit>

      {/* Auditoria: Equipe */}
      <Audit title="Equipe Operacional">
        {team.map((m) => (
          <tr key={m.id} className="border-b border-gray-50 text-xs">
            <td className="py-1 px-2">{m.role}</td>
            <td className="py-1 px-2 text-right">{m.qty}</td>
            <td className="py-1 px-2 text-right">{fmt(m.hourlyRate)}/h</td>
            <td className="py-1 px-2 text-right">{durationH}h</td>
            <td className="py-1 px-2 text-right">{fmt(m.qty * m.hourlyRate * durationH)}</td>
          </tr>
        ))}
      </Audit>

      {/* Auditoria: Energia */}
      <Audit title="Energia">
        {technologies.filter((t) => t.enabled).map((t) => {
          const h = techHours(t);
          const cost = energyCost(t.watts, h, tarifaBase, bandeira);
          return (
            <tr key={t.id} className="border-b border-gray-50 text-xs">
              <td className="py-1 px-2">{t.name}</td>
              <td className="py-1 px-2 text-right">{t.watts}W</td>
              <td className="py-1 px-2 text-right">{h.toFixed(2)}h</td>
              <td className="py-1 px-2 text-right">{fmt(cost)}</td>
            </tr>
          );
        })}
      </Audit>

      {/* Botões de ação */}
      <div className="flex gap-3">
        <button
          onClick={saveProcedure}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium transition-colors"
        >
          Salvar Procedimento
        </button>
        <button
          onClick={exportPdf}
          className="flex-1 bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-lg font-medium transition-colors"
        >
          Exportar PDF
        </button>
      </div>

      {/* Procedimentos salvos */}
      {savedList.length > 0 && (
        <div className="border rounded-lg">
          <h3 className="bg-gray-50 px-4 py-2 text-sm font-semibold border-b">
            Procedimentos Salvos ({savedList.length})
          </h3>
          <div className="divide-y">
            {savedList.map((p, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-2 text-sm hover:bg-gray-50">
                <button
                  onClick={() => loadSaved(p)}
                  className="text-left flex-1"
                  title="Clique para carregar e editar"
                >
                  <span className="font-medium text-blue-700 hover:underline">{p.name}</span>
                  <span className="text-gray-400 ml-2 text-xs">
                    {new Date(p.date).toLocaleDateString("pt-BR")}
                  </span>
                </button>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-blue-600">{fmt(p.precoFinal)}</span>
                  <button
                    onClick={() => deleteSaved(i)}
                    className="text-red-400 hover:text-red-600 text-xs"
                    title="Excluir"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Helpers ── */
function Row({ label, value, bold, indent, sub }: {
  label: string; value: number; bold?: boolean; indent?: boolean; sub?: boolean;
}) {
  return (
    <div className={`flex justify-between px-4 py-1.5 ${bold ? "font-semibold bg-gray-50" : ""} ${indent ? "text-gray-500 text-xs" : ""} ${sub ? "font-medium" : ""}`}>
      <span>{label}</span>
      <span>{fmt(value)}</span>
    </div>
  );
}

function Audit({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="border rounded-lg">
      <summary className="px-4 py-2 text-sm font-semibold cursor-pointer bg-gray-50 hover:bg-gray-100">
        {title}
      </summary>
      <table className="w-full">
        <tbody>{children}</tbody>
      </table>
    </details>
  );
}
