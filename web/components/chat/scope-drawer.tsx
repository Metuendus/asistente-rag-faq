"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Panel lateral para móvil/tablet (< lg). Cierra con Escape o clic en el fondo. */
export function ScopeDrawer({ abierto, onCerrar, children }: { abierto: boolean; onCerrar: () => void; children: ReactNode }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-ink/40" onClick={onCerrar} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Alcance del contenido"
        tabIndex={-1}
        className="absolute inset-y-0 left-0 flex w-[min(88vw,340px)] flex-col bg-canvas shadow-[var(--shadow-panel)] outline-none"
      >
        <div className="flex justify-end p-2">
          <Button variant="ghost" size="icon" onClick={onCerrar} aria-label="Cerrar panel">
            <X aria-hidden="true" />
          </Button>
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
