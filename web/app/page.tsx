"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/chat/app-header";
import { ChatInput } from "@/components/chat/chat-input";
import { DisclaimerBanner } from "@/components/chat/disclaimer-banner";
import { EmptyState } from "@/components/chat/empty-state";
import { AssistantBubble, ErrorBubble, UserBubble } from "@/components/chat/message-bubble";
import { ScopeDrawer } from "@/components/chat/scope-drawer";
import { ScopeSidebar } from "@/components/chat/scope-sidebar";
import { TypingIndicator } from "@/components/chat/typing-indicator";
import { enviarPregunta, obtenerAlcance } from "@/lib/api";
import { PREGUNTAS_EJEMPLO } from "@/lib/preguntas";
import type { Alcance, Mensaje } from "@/lib/types";
import { enmascarar, nuevoId } from "@/lib/utils";

export default function Page() {
  const [alcance, setAlcance] = useState<Alcance | null>(null);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [usarLlm, setUsarLlm] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [sesionId, setSesionId] = useState(() => nuevoId());

  const finRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    obtenerAlcance()
      .then((a) => {
        setAlcance(a);
        if (a.llm_disponible === false) setUsarLlm(false);
      })
      .catch(() => setAlcance(null));
  }, []);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes, ocupado]);

  const preguntar = useCallback(
    async (pregunta: string) => {
      if (ocupado) return;
      setDrawer(false);
      // Tarjetas y CLABE se ocultan en pantalla desde el primer momento.
      setMensajes((m) => [...m, { id: nuevoId(), rol: "usuario", texto: enmascarar(pregunta) }]);
      setOcupado(true);

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const datos = await enviarPregunta({ pregunta, sesion_id: sesionId, usar_llm: usarLlm }, ctrl.signal);
        setMensajes((m) => [...m, { id: nuevoId(), rol: "asistente", datos }]);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setMensajes((m) => [
          ...m,
          { id: nuevoId(), rol: "error", texto: "No pude consultar el contenido. Intenta de nuevo en un momento." },
        ]);
      } finally {
        if (abortRef.current === ctrl) {
          abortRef.current = null;
          setOcupado(false);
        }
      }
    },
    [ocupado, sesionId, usarLlm],
  );

  const nuevaConversacion = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setOcupado(false);
    setMensajes([]);
    setSesionId(nuevoId());
  }, []);

  const cerrarDrawer = useCallback(() => setDrawer(false), []);

  const sidebar = (
    <ScopeSidebar alcance={alcance} preguntas={PREGUNTAS_EJEMPLO} onPregunta={preguntar} deshabilitado={ocupado} />
  );

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <DisclaimerBanner />
      <AppHeader
        usarLlm={usarLlm}
        onUsarLlmChange={setUsarLlm}
        onNuevaConversacion={nuevaConversacion}
        onAbrirAlcance={() => setDrawer(true)}
        ocupado={ocupado}
        llmDisponible={alcance?.llm_disponible ?? true}
      />

      <div className="flex min-h-0 flex-1">
        <aside aria-label="Alcance del contenido" className="hidden w-80 shrink-0 border-r border-hairline-soft bg-canvas lg:block">
          {sidebar}
        </aside>

        <main className="flex min-w-0 flex-1 flex-col bg-surface/50">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6" aria-live="polite" aria-relevant="additions">
            <div className="mx-auto flex max-w-3xl flex-col gap-4">
              {mensajes.length === 0 && !ocupado ? (
                <EmptyState preguntas={PREGUNTAS_EJEMPLO} onPregunta={preguntar} />
              ) : (
                mensajes.map((m) => {
                  if (m.rol === "usuario") return <UserBubble key={m.id} texto={m.texto} />;
                  if (m.rol === "asistente") return <AssistantBubble key={m.id} id={m.id} datos={m.datos} />;
                  return <ErrorBubble key={m.id} texto={m.texto} />;
                })
              )}
              {ocupado && <TypingIndicator />}
              <div ref={finRef} />
            </div>
          </div>
          <ChatInput onEnviar={preguntar} ocupado={ocupado} />
        </main>
      </div>

      <ScopeDrawer abierto={drawer} onCerrar={cerrarDrawer}>
        {sidebar}
      </ScopeDrawer>
    </div>
  );
}
