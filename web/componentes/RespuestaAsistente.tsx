"use client";

import { useState } from "react";
import { ESTADOS, type Respuesta } from "@/lib/tipos";

function urlCorta(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function RespuestaAsistente({ datos }: { datos: Respuesta }) {
  const [abierto, setAbierto] = useState(false);
  const estado = ESTADOS[datos.tipo] ?? ESTADOS.sin_fuente;
  const verificadas = datos.cifras_no_verificadas.length === 0;

  return (
    <div className="max-w-[85%] space-y-3 rounded-2xl rounded-tl-sm bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${estado.clase}`}>
        {estado.etiqueta}
      </span>
      <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-800">{datos.respuesta}</p>

      {datos.fuentes.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Fuentes</p>
          {datos.fuentes.map((f) => (
            <a key={f.url} href={f.url} target="_blank" rel="noreferrer"
               className="block rounded-lg border border-slate-200 px-3 py-2 transition hover:border-indigo-300 hover:bg-indigo-50/40">
              <span className="block text-sm font-medium text-slate-700">[{f.n}] {f.titulo}</span>
              <span className="block truncate text-xs text-slate-500">{urlCorta(f.url)} · descargada el {f.fecha}</span>
            </a>
          ))}
        </div>
      )}

      {datos.fuentes.length > 0 && (
        <p className={`text-xs ${verificadas ? "text-emerald-700" : "text-orange-700"}`}>
          {verificadas
            ? "✓ Todas las cifras aparecen en las fuentes citadas"
            : `⚠ Cifras sin respaldo en las fuentes: ${datos.cifras_no_verificadas.join(", ")}`}
        </p>
      )}

      <button onClick={() => setAbierto(!abierto)} className="text-xs text-slate-400 hover:text-slate-600">
        {abierto ? "▾" : "▸"} Detalle técnico
      </button>
      {abierto && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-600">
          <dt>modo</dt><dd>{datos.modo}</dd>
          <dt>control</dt><dd>{datos.traza.control}</dd>
          <dt>BM25</dt><dd>{datos.traza.puntaje_bm25}</dd>
          <dt>segundos</dt><dd>{datos.segundos}</dd>
          <dt>recuperados</dt>
          <dd className="space-y-0.5">{datos.traza.recuperados.map((u) => <div key={u} className="truncate">{urlCorta(u)}</div>)}</dd>
        </dl>
      )}
    </div>
  );
}
