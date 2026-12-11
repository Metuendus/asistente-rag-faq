import { BadgeCheck, TriangleAlert } from "lucide-react";

/** Indicador de verificación de cifras contra las fuentes. */
export function FiguresCheck({ noVerificadas }: { noVerificadas: string[] }) {
  if (noVerificadas.length === 0) {
    return (
      <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ok-fg">
        <BadgeCheck aria-hidden="true" className="size-4" />
        Cifras verificadas en las fuentes
      </p>
    );
  }
  return (
    <div
      role="alert"
      className="flex gap-2 rounded-[var(--radius-input)] border border-review-fg/25 bg-review-bg px-3 py-2 text-[13px] text-review-fg"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Cifras no encontradas en las fuentes</p>
        <ul className="flex flex-wrap gap-1.5">
          {noVerificadas.map((c) => (
            <li key={c} className="rounded-md bg-white/70 px-1.5 py-0.5 font-mono text-xs">
              {c}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
