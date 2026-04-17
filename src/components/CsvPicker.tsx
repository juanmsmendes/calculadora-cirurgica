"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Badge } from "./Badge";
import { norm } from "@/lib/utils";
import { unitPriceFromCsv } from "@/lib/matching/boxQty";
import type { CsvRow, MatchResult } from "@/lib/state/types";

interface CsvPickerProps {
  csvRows: CsvRow[];
  match?: MatchResult;
  onSelect: (match: MatchResult) => void;
  onClear: () => void;
}

export function CsvPicker({ csvRows, match, onSelect, onClear }: CsvPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  // Fecha ao clicar fora
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, close]);

  const filtered = csvRows
    .map((row, i) => ({ row, i }))
    .filter(({ row }) => {
      if (!query) return true;
      return norm(row.name).includes(norm(query));
    })
    .slice(0, 30);

  if (!open) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setOpen(true)}
          className="text-left text-xs px-2 py-1 rounded border border-gray-200 hover:border-blue-400 bg-white truncate max-w-[200px]"
          title={match?.csvName}
        >
          {match ? match.csvName : "Selecionar..."}
        </button>
        <Badge source={match?.source ?? "pending"} />
        {match && (
          <button onClick={onClear} className="text-red-400 hover:text-red-600 text-xs" title="Limpar">
            ✕
          </button>
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <input
        autoFocus
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar no CSV..."
        className="w-full text-xs px-2 py-1 rounded border border-blue-400 outline-none"
      />
      <div className="absolute z-50 mt-1 w-72 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
        {filtered.length === 0 && (
          <div className="px-3 py-2 text-xs text-gray-400">Nenhum item encontrado</div>
        )}
        {filtered.map(({ row, i }) => {
          const up = unitPriceFromCsv(row.name, row.price);
          return (
            <button
              key={i}
              onClick={() => {
                onSelect({
                  csvIndex: i,
                  csvName: row.name,
                  unitPrice: up,
                  score: 100,
                  source: "manual",
                });
                close();
              }}
              className="w-full text-left px-3 py-1.5 text-xs hover:bg-blue-50 flex justify-between border-b border-gray-50"
            >
              <span className="truncate mr-2">{row.name}</span>
              <span className="text-gray-500 shrink-0">
                R$ {up.toFixed(2)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
