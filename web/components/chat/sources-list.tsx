import { ExternalLink } from "lucide-react";
import type { Fuente } from "@/lib/types";
import { acortarUrl, formatearFecha } from "@/lib/utils";

export function SourcesList({ fuentes, prefijo }: { fuentes: Fuente[]; prefijo: string }) {
  if (fuentes.length === 0) return null;
  return (
    <section aria-label="Fuentes citadas" className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-steel">Fuentes</h3>
      <ol className="flex flex-col gap-2">
        {fuentes.map((f) => (
          <li
            key={f.n}
            id={`${prefijo}-fuente-${f.n}`}
            className="flex gap-3 rounded-[var(--radius-tile)] border border-hairline bg-canvas p-3"
          >
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-soft text-xs font-semibold text-ink"
            >
              {f.n}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm font-medium text-ink">{f.titulo}</p>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                title={f.url}
                className="inline-flex min-w-0 items-center gap-1 text-[13px] text-focus underline-offset-2 hover:underline"
              >
                <span className="truncate">{acortarUrl(f.url)}</span>
                <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="sr-only">(abre en otra pestaña)</span>
              </a>
              <p className="text-xs text-steel">descargada el {formatearFecha(f.fecha)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
