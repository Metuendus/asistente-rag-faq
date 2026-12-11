"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX = 500;

export function ChatInput({ onEnviar, ocupado }: { onEnviar: (t: string) => void; ocupado: boolean }) {
  const [texto, setTexto] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const limpio = texto.trim();
  const puedeEnviar = limpio.length > 0 && !ocupado;

  function enviar(e?: FormEvent) {
    e?.preventDefault();
    if (!puedeEnviar) return;
    onEnviar(limpio);
    setTexto("");
    ref.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      enviar();
    }
  }

  return (
    <form onSubmit={enviar} className="border-t border-hairline-soft bg-canvas px-4 pb-4 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-[24px] border border-hairline bg-canvas p-1.5 pl-4 focus-within:border-focus focus-within:ring-1 focus-within:ring-focus">
        <label htmlFor="pregunta" className="sr-only">
          Escribe tu pregunta
        </label>
        <textarea
          id="pregunta"
          ref={ref}
          rows={1}
          value={texto}
          maxLength={MAX}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Pregunta sobre tarjetas, cuentas, créditos, comisiones…"
          className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[15px] leading-6 text-ink outline-none [field-sizing:content] placeholder:text-stone focus-visible:outline-none"
        />
        <Button type="submit" size="icon" disabled={!puedeEnviar} aria-label="Enviar pregunta">
          <ArrowUp aria-hidden="true" />
        </Button>
      </div>
      <p className="mx-auto mt-2 max-w-3xl px-2 text-center text-[11px] text-steel">
        Enter para enviar · Shift + Enter para salto de línea · {texto.length}/{MAX}
      </p>
    </form>
  );
}
