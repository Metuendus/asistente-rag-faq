"use client";

import { useEffect, useRef, useState } from "react";
import { RespuestaAsistente } from "@/componentes/RespuestaAsistente";
import { EJEMPLOS, type Alcance, type Mensaje, type Respuesta } from "@/lib/tipos";

export default function Inicio() {
  const [alcance, setAlcance] = useState<Alcance | null>(null);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(false);
  const [usarLlm, setUsarLlm] = useState(true);
  const sesion = useRef<string | null>(null);
  const [error, setError] = useState("");
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/alcance").then((r) => r.json()).then((a: Alcance) => {
      setAlcance(a);
      if (!a.llm_disponible) setUsarLlm(false);
    }).catch(() => setError("No pude conectar con el backend. ¿Está corriendo en el puerto 8000?"));
  }, []);

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, cargando]);

  async function enviar(pregunta: string) {
    if (!pregunta.trim() || cargando) return;
    setTexto("");
    setError("");
    setCargando(true);
    sesion.current ??= crypto.randomUUID();
    setMensajes((m) => [...m, { rol: "usuario", texto: pregunta }]);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pregunta, sesion_id: sesion.current, usar_llm: usarLlm }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const datos: Respuesta = await r.json();
      // El dato sensible se enmascara también en lo que ve el usuario.
      setMensajes((m) => [...m.slice(0, -1), { rol: "usuario", texto: datos.pregunta_visible }, { rol: "asistente", datos }]);
    } catch (e) {
      setError(`No obtuve respuesta (${(e as Error).message}).`);
    } finally {
      setCargando(false);
    }
  }

  function reiniciar() {
    setMensajes([]);
    sesion.current = null;
  }

  return (
    <div className="flex h-dvh flex-col bg-slate-50 text-slate-900">
      <div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
        <strong>Ejercicio de evaluación. No es un canal oficial.</strong> Responde solo con contenido público
        de banamex.com. No escribas datos personales, números de tarjeta ni contraseñas.
      </div>

      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <div>
          <h1 className="text-base font-semibold">Asistente de preguntas frecuentes</h1>
          <p className="text-xs text-slate-500">Prototipo · RAG con fuentes citadas · Google ADK + Claude</p>
        </div>
        <div className="flex items-center gap-4">
          <label className={`flex items-center gap-2 text-sm ${alcance?.llm_disponible ? "" : "opacity-50"}`}
                 title={alcance?.llm_disponible ? "" : "Sin ANTHROPIC_API_KEY: modo extractivo"}>
            <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={usarLlm}
                   disabled={!alcance?.llm_disponible} onChange={(e) => setUsarLlm(e.target.checked)} />
            Usar LLM
          </label>
          <button onClick={reiniciar}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50">
            Nueva conversación
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-72 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-5 md:block">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Alcance</h2>
          {alcance && (
            <>
              <p className="mt-2 text-sm text-slate-600">
                {alcance.paginas} páginas · {alcance.fragmentos.toLocaleString("es-MX")} fragmentos
                <br />descargadas el {alcance.fecha_descarga}
              </p>
              <ul className="mt-3 space-y-1 text-sm">
                {alcance.secciones.map((s) => (
                  <li key={s.nombre} className="flex justify-between gap-2 text-slate-600">
                    <span className="truncate">{s.nombre}</span><span className="text-slate-400">{s.paginas}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-xs text-slate-400">
                {alcance.motor} · {alcance.llm_disponible ? alcance.modelo : "sin LLM (extractivo)"}
              </p>
            </>
          )}
          <h2 className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-400">Prueba con</h2>
          <div className="mt-2 space-y-1.5">
            {EJEMPLOS.map((e) => (
              <button key={e} onClick={() => enviar(e)} disabled={cargando}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-indigo-50 disabled:opacity-50">
                {e}
              </button>
            ))}
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 md:px-10">
            {mensajes.length === 0 && (
              <div className="mx-auto mt-16 max-w-md text-center text-slate-500">
                <p className="text-lg font-medium text-slate-700">¿En qué te ayudo?</p>
                <p className="mt-2 text-sm">Pregunta sobre tarjetas de crédito, cuentas, créditos, banca digital,
                  aclaraciones o comisiones. Cada respuesta cita la página de donde sale.</p>
              </div>
            )}
            {mensajes.map((m, i) => m.rol === "usuario" ? (
              <div key={i} className="flex justify-end">
                <p className="max-w-[75%] rounded-2xl rounded-tr-sm bg-indigo-600 px-4 py-2.5 text-[15px] text-white">{m.texto}</p>
              </div>
            ) : (
              <div key={i} className="flex"><RespuestaAsistente datos={m.datos} /></div>
            ))}
            {cargando && <p className="animate-pulse text-sm text-slate-500">Buscando en el contenido…</p>}
            {error && <p className="text-sm text-rose-600">{error}</p>}
            <div ref={fin} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); enviar(texto); }}
                className="border-t border-slate-200 bg-white px-4 py-3 md:px-10">
            <div className="flex gap-2">
              <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe tu pregunta"
                     className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
              <button type="submit" disabled={cargando || !texto.trim()}
                      className="rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40">
                Enviar
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
