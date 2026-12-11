import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "https://www.sitio.test/tarjetas/anualidad?x=1" → "sitio.test/tarjetas/anualidad" */
export function acortarUrl(url: string, max = 48): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    const ruta = u.pathname.replace(/\/$/, "");
    const corto = `${host}${ruta}`;
    return corto.length > max ? `${corto.slice(0, max - 1)}…` : corto;
  } catch {
    return url;
  }
}

/** "2026-12-08" → "8 dic 2026" */
export function formatearFecha(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${d} ${meses[m - 1]} ${y}`;
}

export function nuevoId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const numero = new Intl.NumberFormat("es-MX");

/** Oculta números de tarjeta (15-16 dígitos) y CLABE (18), igual que el backend. */
export function enmascarar(texto: string): string {
  return texto.replace(/\b(?:\d[ -]?){15,16}\b/g, "[dato oculto]").replace(/\b\d{18}\b/g, "[dato oculto]");
}
