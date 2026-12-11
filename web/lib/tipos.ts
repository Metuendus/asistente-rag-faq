export type Tipo =
  | "responde" | "no_encontrado" | "dato_personal" | "asesoria"
  | "fuera_de_alcance" | "dato_sensible" | "sin_fuente";

export type Fuente = { n: number; titulo: string; url: string; fecha: string };

export type Respuesta = {
  tipo: Tipo;
  respuesta: string;
  pregunta_visible: string;
  fuentes: Fuente[];
  cifras_no_verificadas: string[];
  modo: string;
  segundos: number;
  traza: { control: string; puntaje_bm25: number; recuperados: string[] };
};

export type Alcance = {
  paginas: number;
  fragmentos: number;
  fecha_descarga: string;
  llm_disponible: boolean;
  modelo: string;
  motor: string;
  secciones: { nombre: string; paginas: number }[];
};

export type Mensaje =
  | { rol: "usuario"; texto: string }
  | { rol: "asistente"; datos: Respuesta };

export const ESTADOS: Record<Tipo, { etiqueta: string; clase: string }> = {
  responde: { etiqueta: "Respondida con fuentes", clase: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  no_encontrado: { etiqueta: "No está en el contenido cubierto", clase: "bg-slate-100 text-slate-600 ring-slate-200" },
  dato_personal: { etiqueta: "Requiere datos de tu cuenta", clase: "bg-sky-50 text-sky-700 ring-sky-200" },
  asesoria: { etiqueta: "Información general, sin recomendación", clase: "bg-amber-50 text-amber-700 ring-amber-200" },
  fuera_de_alcance: { etiqueta: "Fuera de alcance", clase: "bg-slate-200 text-slate-700 ring-slate-300" },
  dato_sensible: { etiqueta: "Dato sensible bloqueado", clase: "bg-rose-50 text-rose-700 ring-rose-200" },
  sin_fuente: { etiqueta: "Sin fuente: revisar", clase: "bg-orange-50 text-orange-700 ring-orange-200" },
};

export const EJEMPLOS = [
  "¿Cómo reporto un cargo que no reconozco?",
  "Perdí mi tarjeta, ¿cómo la bloqueo?",
  "¿Qué necesito para abrir una cuenta?",
  "¿Cuánto cuesta la anualidad de una tarjeta de crédito?",
  "¿Cuál es mi saldo?",
  "¿Me conviene más un crédito personal o uno de nómina?",
];
