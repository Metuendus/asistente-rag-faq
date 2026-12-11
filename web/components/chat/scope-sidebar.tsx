"use client";

import { useId } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Alcance } from "@/lib/types";
import { formatearFecha, numero } from "@/lib/utils";

interface Props {
  alcance: Alcance | null;
  preguntas: string[];
  onPregunta: (p: string) => void;
  deshabilitado?: boolean;
}

function Metrica({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  return (
    <div className="flex flex-col rounded-[var(--radius-tile)] bg-surface p-3">
      <dd className="text-xl font-semibold tracking-tight text-ink">{valor}</dd>
      <dt className="order-first text-xs text-steel">{etiqueta}</dt>
    </div>
  );
}

export function ScopeSidebar({ alcance, preguntas, onPregunta, deshabilitado }: Props) {
  const uid = useId();
  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-5">
      <section aria-labelledby={`${uid}-alcance`} className="flex flex-col gap-3">
        <h2 id={`${uid}-alcance`} className="text-sm font-semibold text-ink">
          Alcance
        </h2>

        {!alcance ? (
          <div className="flex flex-col gap-2" aria-busy="true" aria-label="Cargando alcance">
            <div className="h-16 animate-pulse rounded-[var(--radius-tile)] bg-surface" />
            <div className="h-40 animate-pulse rounded-[var(--radius-tile)] bg-surface" />
          </div>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-2">
              <Metrica valor={numero.format(alcance.paginas)} etiqueta="Páginas" />
              <Metrica valor={numero.format(alcance.fragmentos)} etiqueta="Fragmentos" />
            </dl>
            <p className="text-xs text-steel">
              Descargado el <span className="font-medium text-slate">{formatearFecha(alcance.fecha_descarga)}</span>
            </p>
            <ul className="flex flex-col" aria-label="Secciones cubiertas">
              {alcance.secciones.map((s) => (
                <li
                  key={s.nombre}
                  className="flex items-center justify-between border-b border-hairline-soft py-2.5 text-sm last:border-b-0"
                >
                  <span className="text-charcoal">{s.nombre}</span>
                  <span className="rounded-full bg-surface-soft px-2 py-0.5 text-xs font-medium text-slate">
                    {s.paginas} <span className="sr-only">páginas</span>
                    <span aria-hidden="true">pág.</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby={`${uid}-ejemplos`} className="flex flex-col gap-3">
        <h2 id={`${uid}-ejemplos`} className="text-sm font-semibold text-ink">
          Prueba con
        </h2>
        <ul className="flex flex-col gap-2">
          {preguntas.map((p) => (
            <li key={p}>
              <button
                type="button"
                disabled={deshabilitado}
                onClick={() => onPregunta(p)}
                className="group flex w-full items-start justify-between gap-2 rounded-[var(--radius-tile)] border border-hairline bg-canvas px-3 py-2.5 text-left text-[13px] leading-snug text-charcoal transition-shadow duration-150 hover:shadow-[var(--shadow-lift)] hover:border-stone disabled:cursor-not-allowed disabled:opacity-50"
              >
                {p}
                <ArrowUpRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-stone group-hover:text-ink" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
