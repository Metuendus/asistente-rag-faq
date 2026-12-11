/**
 * Cliente de la API. Por defecto llama al backend real en el mismo origen (Next.js reescribe /api/*
 * hacia FastAPI). Con NEXT_PUBLIC_USE_MOCK=true usa datos simulados, útil para trabajar solo la interfaz.
 */
import { ALCANCE_MOCK, responderMock } from "./mock-data";
import type { Alcance, ChatRequest, ChatResponse } from "./types";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function obtenerAlcance(): Promise<Alcance> {
  if (USE_MOCK) {
    await esperar(250);
    return ALCANCE_MOCK;
  }
  const res = await fetch(`${API_URL}/api/alcance`, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET /api/alcance → ${res.status}`);
  return res.json();
}

export async function enviarPregunta(body: ChatRequest, signal?: AbortSignal): Promise<ChatResponse> {
  if (USE_MOCK) {
    const data = responderMock(body);
    // Latencia simulada proporcional al modo, con tope para no frenar demos
    await esperar(Math.min(data.segundos * 1000, 1800));
    if (signal?.aborted) throw new DOMException("Cancelado", "AbortError");
    return data;
  }
  const res = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new Error(`POST /api/chat → ${res.status}`);
  return res.json();
}
