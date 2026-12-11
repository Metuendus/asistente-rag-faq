import { Search } from "lucide-react";

export function EmptyState({ preguntas, onPregunta }: { preguntas: string[]; onPregunta: (p: string) => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 py-10 text-center sm:py-16">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface text-ink">
        <Search aria-hidden="true" className="size-5" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">¿Qué duda bancaria tienes?</h2>
        <p className="text-[15px] leading-relaxed text-slate">
          Respondo solo con el contenido público descargado y cito cada fuente. Si algo no está cubierto, te lo digo.
        </p>
      </div>
      <ul className="flex flex-wrap justify-center gap-2 lg:hidden">
        {preguntas.slice(0, 3).map((p) => (
          <li key={p}>
            <button
              type="button"
              onClick={() => onPregunta(p)}
              className="min-h-11 rounded-full border border-hairline px-4 py-2 text-[13px] text-charcoal hover:bg-surface"
            >
              {p}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
