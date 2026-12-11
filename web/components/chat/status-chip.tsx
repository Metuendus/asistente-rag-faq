import {
  Ban,
  CircleCheck,
  CircleSlash,
  FileQuestion,
  Info,
  ShieldAlert,
  TriangleAlert,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { TipoRespuesta } from "@/lib/types";

type Config = { etiqueta: string; tone: NonNullable<BadgeProps["tone"]>; Icono: LucideIcon };

export const ESTADOS: Record<TipoRespuesta, Config> = {
  responde: { etiqueta: "Respondida con fuentes", tone: "ok", Icono: CircleCheck },
  no_encontrado: { etiqueta: "No está en el contenido cubierto", tone: "none", Icono: FileQuestion },
  dato_personal: { etiqueta: "Requiere datos de tu cuenta", tone: "info", Icono: UserRound },
  asesoria: { etiqueta: "Información general, sin recomendación", tone: "warn", Icono: Info },
  fuera_de_alcance: { etiqueta: "Fuera de alcance", tone: "scope", Icono: CircleSlash },
  dato_sensible: { etiqueta: "Dato sensible bloqueado", tone: "danger", Icono: ShieldAlert },
  sin_fuente: { etiqueta: "Sin fuente: revisar", tone: "review", Icono: TriangleAlert },
};

export function StatusChip({ tipo }: { tipo: TipoRespuesta }) {
  const cfg = ESTADOS[tipo] ?? { etiqueta: tipo, tone: "none" as const, Icono: Ban };
  const { Icono } = cfg;
  return (
    <Badge tone={cfg.tone} data-tipo={tipo}>
      <Icono aria-hidden="true" />
      {cfg.etiqueta}
    </Badge>
  );
}
