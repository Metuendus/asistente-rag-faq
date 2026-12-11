import { Fragment } from "react";
import { CircleAlert } from "lucide-react";
import type { ChatResponse } from "@/lib/types";
import { StatusChip } from "./status-chip";
import { SourcesList } from "./sources-list";
import { FiguresCheck } from "./figures-check";
import { TechnicalDetails } from "./technical-details";

export function UserBubble({ texto }: { texto: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] whitespace-pre-wrap rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-relaxed text-white sm:max-w-[70%]">
        <span className="sr-only">Tú: </span>
        {texto}
      </p>
    </div>
  );
}

/** Convierte las referencias [n] del texto en enlaces a la fuente correspondiente. */
function TextoConCitas({ texto, total, prefijo }: { texto: string; total: number; prefijo: string }) {
  const partes = texto.split(/(\[\d+\])/g);
  return (
    <>
      {partes.map((p, i) => {
        const m = p.match(/^\[(\d+)\]$/);
        const n = m ? Number(m[1]) : 0;
        if (!m || n < 1 || n > total) return <Fragment key={i}>{p}</Fragment>;
        return (
          <a
            key={i}
            href={`#${prefijo}-fuente-${n}`}
            aria-label={`Fuente ${n}`}
            className="mx-0.5 inline-flex size-5 -translate-y-px items-center justify-center rounded-full bg-surface-soft align-middle text-[11px] font-semibold text-ink no-underline hover:bg-hairline"
          >
            {n}
          </a>
        );
      })}
    </>
  );
}

export function AssistantBubble({ id, datos }: { id: string; datos: ChatResponse }) {
  const mostrarCifras = datos.fuentes.length > 0 || datos.cifras_no_verificadas.length > 0;
  return (
    <article className="flex max-w-full flex-col gap-3 rounded-[var(--radius-card)] border border-hairline bg-canvas p-4 sm:max-w-[85%]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="sr-only">Asistente:</span>
        <StatusChip tipo={datos.tipo} />
      </div>
      <p className="whitespace-pre-line text-[15px] leading-relaxed text-charcoal">
        <TextoConCitas texto={datos.respuesta} total={datos.fuentes.length} prefijo={id} />
      </p>
      <SourcesList fuentes={datos.fuentes} prefijo={id} />
      {mostrarCifras && <FiguresCheck noVerificadas={datos.cifras_no_verificadas} />}
      <TechnicalDetails datos={datos} />
    </article>
  );
}

export function ErrorBubble({ texto }: { texto: string }) {
  return (
    <div
      role="alert"
      className="flex max-w-full items-start gap-2 rounded-[var(--radius-tile)] border border-danger-fg/20 bg-danger-bg px-4 py-3 text-sm text-danger-fg sm:max-w-[85%]"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {texto}
    </div>
  );
}
