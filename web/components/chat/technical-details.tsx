"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { ChatResponse } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TechnicalDetails({ datos }: { datos: ChatResponse }) {
  const [abierto, setAbierto] = useState(false);
  const { modo, segundos, traza } = datos;

  return (
    <Collapsible open={abierto} onOpenChange={setAbierto} className="border-t border-hairline-soft pt-2">
      <CollapsibleTrigger className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-slate hover:bg-surface">
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 transition-transform duration-150", abierto && "rotate-180")}
        />
        Detalle técnico
      </CollapsibleTrigger>
      <CollapsibleContent>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-[var(--radius-input)] bg-surface p-3 text-[13px]">
          <dt className="text-steel">Modo</dt>
          <dd className="font-medium text-ink">{traza.detalle ?? (modo === "modelo" ? "Modelo (LLM)" : "Extractivo")}</dd>

          <dt className="text-steel">Tiempo</dt>
          <dd className="font-mono text-ink">{segundos.toFixed(2)} s</dd>

          <dt className="text-steel">Control</dt>
          <dd className="break-words font-mono text-xs text-ink">{traza.control}</dd>

          <dt className="text-steel">Puntaje BM25</dt>
          <dd className="font-mono text-ink">{traza.puntaje_bm25 === null ? "—" : traza.puntaje_bm25.toFixed(2)}</dd>

          <dt className="text-steel">Recuperados</dt>
          <dd className="min-w-0">
            {traza.recuperados.length === 0 ? (
              <span className="text-steel">Ninguno</span>
            ) : (
              <ul className="flex flex-col gap-1">
                {traza.recuperados.map((u) => (
                  <li key={u} className="truncate font-mono text-xs text-ink" title={u}>
                    {u}
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </dl>
      </CollapsibleContent>
    </Collapsible>
  );
}
