"use client";

import { useId } from "react";
import { MessageSquarePlus, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface Props {
  usarLlm: boolean;
  onUsarLlmChange: (v: boolean) => void;
  onNuevaConversacion: () => void;
  onAbrirAlcance: () => void;
  ocupado: boolean;
  llmDisponible?: boolean;
}

export function AppHeader({ usarLlm, onUsarLlmChange, onNuevaConversacion, onAbrirAlcance, ocupado, llmDisponible = true }: Props) {
  const switchId = useId();
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-hairline-soft bg-canvas px-4 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onAbrirAlcance}
        aria-label="Ver alcance del contenido"
      >
        <PanelLeft aria-hidden="true" />
      </Button>

      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-base font-semibold tracking-tight text-ink sm:text-lg">
          Asistente de dudas bancarias
        </h1>
        <p className="hidden text-xs text-steel sm:block">Prototipo · responde solo con contenido público descargado</p>
      </div>

      <div className="flex items-center gap-2">
        <Switch id={switchId} checked={usarLlm} onCheckedChange={onUsarLlmChange} disabled={ocupado || !llmDisponible} />
        <label
          htmlFor={switchId}
          title={llmDisponible ? undefined : "Sin ANTHROPIC_API_KEY: responde en modo extractivo"}
          className="cursor-pointer text-sm font-medium text-ink"
        >
          Usar LLM
        </label>
      </div>

      <Button variant="subtle" size="sm" onClick={onNuevaConversacion} className="max-sm:size-11 max-sm:px-0">
        <MessageSquarePlus aria-hidden="true" />
        <span className="max-sm:sr-only">Nueva conversación</span>
      </Button>
    </header>
  );
}
