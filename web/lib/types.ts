/** Contrato de la API (POST /api/chat, GET /api/alcance). */

export type TipoRespuesta =
  | "responde"
  | "no_encontrado"
  | "dato_personal"
  | "asesoria"
  | "fuera_de_alcance"
  | "dato_sensible"
  | "sin_fuente";

export type Modo = "modelo" | "extractivo";

export interface Fuente {
  n: number;
  titulo: string;
  url: string;
  /** ISO yyyy-mm-dd: fecha de descarga de la página */
  fecha: string;
}

export interface Traza {
  control: string;
  puntaje_bm25: number | null;
  recuperados: string[];
  /** Detalle del motor, p. ej. "ADK · claude-haiku-5-5" o "extractivo (falló ADK: …)" */
  detalle?: string;
}

export interface ChatRequest {
  pregunta: string;
  sesion_id: string;
  usar_llm: boolean;
}

export interface ChatResponse {
  tipo: TipoRespuesta;
  respuesta: string;
  fuentes: Fuente[];
  cifras_no_verificadas: string[];
  modo: Modo;
  segundos: number;
  /** La pregunta con tarjetas y CLABE ocultas, tal como debe verse en pantalla */
  pregunta_visible?: string;
  traza: Traza;
}

export interface Seccion {
  nombre: string;
  paginas: number;
}

export interface Alcance {
  paginas: number;
  fragmentos: number;
  fecha_descarga: string;
  secciones: Seccion[];
  llm_disponible?: boolean;
  modelo?: string;
  motor?: string;
}

/** Mensajes en el estado del cliente */
export type Mensaje =
  | { id: string; rol: "usuario"; texto: string }
  | { id: string; rol: "asistente"; datos: ChatResponse }
  | { id: string; rol: "error"; texto: string };
