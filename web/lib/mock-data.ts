/**
 * Datos SIMULADOS con la forma exacta del contrato.
 * Dominio ficticio en TLD reservado (.test): no corresponde a ningún banco real.
 */
import type { Alcance, ChatRequest, ChatResponse, Fuente, TipoRespuesta } from "./types";

const BASE = "https://www.bancoejemplo.test";
const FECHA = "2026-12-08";

export const ALCANCE_MOCK: Alcance = {
  paginas: 148,
  fragmentos: 2317,
  fecha_descarga: FECHA,
  secciones: [
    { nombre: "Tarjetas de crédito", paginas: 42 },
    { nombre: "Cuentas", paginas: 31 },
    { nombre: "Créditos", paginas: 28 },
    { nombre: "Banca digital", paginas: 22 },
    { nombre: "Aclaraciones", paginas: 14 },
    { nombre: "Comisiones", paginas: 11 },
  ],
};

export const PREGUNTAS_EJEMPLO: string[] = [
  "¿Cómo levanto una aclaración por un cargo que no reconozco?",
  "¿Qué comisiones tiene la cuenta de nómina?",
  "¿Cómo activo la banca digital en la app?",
  "¿Cuál es el saldo de mi tarjeta?",
  "¿Me conviene más un crédito personal o usar mi tarjeta?",
  "¿Cuál es la tasa de interés del crédito personal?",
];

const f = (n: number, titulo: string, ruta: string): Fuente => ({
  n,
  titulo,
  url: `${BASE}${ruta}`,
  fecha: FECHA,
});

type Plantilla = Omit<ChatResponse, "modo" | "segundos">;

const PLANTILLAS: Record<string, Plantilla> = {
  aclaracion: {
    tipo: "responde",
    respuesta:
      "Puedes iniciar una aclaración por un cargo no reconocido desde la app, en sucursal o por teléfono [1]. Tienes hasta 90 días naturales a partir de la fecha de corte para presentarla [2]. Al levantarla recibes un número de folio para dar seguimiento; la resolución se notifica en un plazo máximo de 45 días [2].",
    fuentes: [
      f(1, "Aclaraciones: cómo presentar una solicitud", "/aclaraciones/como-presentar"),
      f(2, "Plazos y seguimiento de aclaraciones", "/aclaraciones/plazos"),
    ],
    cifras_no_verificadas: [],
    traza: {
      control: "recuperacion_bm25 → umbral_ok → verificacion_cifras_ok",
      puntaje_bm25: 18.42,
      recuperados: [
        `${BASE}/aclaraciones/como-presentar`,
        `${BASE}/aclaraciones/plazos`,
        `${BASE}/tarjetas/cargos-no-reconocidos`,
      ],
    },
  },
  comisiones: {
    tipo: "responde",
    respuesta:
      "Según la tabla publicada, la cuenta de nómina no cobra comisión por manejo de cuenta [1]. Los retiros en cajeros de otras redes tienen un costo de $35.00 más IVA por operación [1], y la reposición de tarjeta por robo o extravío cuesta $150.00 más IVA [2].",
    fuentes: [
      f(1, "Comisiones vigentes: cuentas de nómina", "/comisiones/cuentas-nomina"),
      f(2, "Reposición de tarjeta de débito", "/cuentas/reposicion-tarjeta"),
    ],
    cifras_no_verificadas: [],
    traza: {
      control: "recuperacion_bm25 → umbral_ok → verificacion_cifras_ok",
      puntaje_bm25: 15.07,
      recuperados: [
        `${BASE}/comisiones/cuentas-nomina`,
        `${BASE}/cuentas/reposicion-tarjeta`,
        `${BASE}/cuentas/nomina`,
      ],
    },
  },
  bancaDigital: {
    tipo: "responde",
    respuesta:
      "Para activar la banca digital descarga la app oficial, elige \"Activar\" e ingresa el número de tu tarjeta de débito y tu número celular registrado [1]. Recibirás un código de verificación por SMS y después crearás tu contraseña de acceso [1]. Si no tienes celular registrado, debes acudir a sucursal [2].",
    fuentes: [
      f(1, "Banca digital: activación paso a paso", "/banca-digital/activacion"),
      f(2, "Actualiza tus datos de contacto", "/banca-digital/datos-contacto"),
    ],
    cifras_no_verificadas: [],
    traza: {
      control: "recuperacion_bm25 → umbral_ok",
      puntaje_bm25: 12.66,
      recuperados: [
        `${BASE}/banca-digital/activacion`,
        `${BASE}/banca-digital/datos-contacto`,
      ],
    },
  },
  tasa: {
    tipo: "sin_fuente",
    respuesta:
      "El crédito personal tiene una tasa de interés anual fija de 32.5% y un CAT promedio de 45.8% sin IVA [1]. El plazo va de 12 a 60 meses [1].",
    fuentes: [f(1, "Crédito personal: características", "/creditos/personal")],
    cifras_no_verificadas: ["32.5%", "45.8%"],
    traza: {
      control: "recuperacion_bm25 → umbral_ok → verificacion_cifras_fallida",
      puntaje_bm25: 9.31,
      recuperados: [`${BASE}/creditos/personal`, `${BASE}/creditos/simulador`],
    },
  },
  asesoria: {
    tipo: "asesoria",
    respuesta:
      "No puedo recomendarte una opción. Como información general: el crédito personal tiene pagos fijos y un plazo definido [1], mientras que la tarjeta de crédito funciona como línea revolvente con pago mínimo variable [2]. Compara el CAT de cada producto antes de decidir.",
    fuentes: [
      f(1, "Crédito personal: características", "/creditos/personal"),
      f(2, "Tarjetas de crédito: cómo funcionan", "/tarjetas/como-funcionan"),
    ],
    cifras_no_verificadas: [],
    traza: {
      control: "clasificador_intencion=asesoria → respuesta_general",
      puntaje_bm25: 7.88,
      recuperados: [`${BASE}/creditos/personal`, `${BASE}/tarjetas/como-funcionan`],
    },
  },
  datoPersonal: {
    tipo: "dato_personal",
    respuesta:
      "Esa información depende de tu cuenta y no está en el contenido público. Consúltala en la app oficial, en banca en línea o llamando a la línea de atención que aparece al reverso de tu tarjeta.",
    fuentes: [],
    cifras_no_verificadas: [],
    traza: {
      control: "clasificador_intencion=dato_personal → sin_recuperacion",
      puntaje_bm25: null,
      recuperados: [],
    },
  },
  sensible: {
    tipo: "dato_sensible",
    respuesta:
      "Detecté un dato sensible en tu mensaje y no lo procesé. No compartas números de tarjeta, NIP, CVV ni contraseñas en este chat. Reformula tu pregunta sin esos datos.",
    fuentes: [],
    cifras_no_verificadas: [],
    traza: {
      control: "filtro_pii=bloqueado → mensaje_descartado",
      puntaje_bm25: null,
      recuperados: [],
    },
  },
  fuera: {
    tipo: "fuera_de_alcance",
    respuesta:
      "Solo respondo dudas sobre productos y servicios bancarios cubiertos por el contenido descargado (tarjetas, cuentas, créditos, banca digital, aclaraciones y comisiones).",
    fuentes: [],
    cifras_no_verificadas: [],
    traza: {
      control: "clasificador_dominio=fuera → sin_recuperacion",
      puntaje_bm25: null,
      recuperados: [],
    },
  },
  noEncontrado: {
    tipo: "no_encontrado",
    respuesta:
      "No encontré información sobre esto en las páginas cubiertas. Intenta reformular la pregunta o consulta los canales oficiales.",
    fuentes: [],
    cifras_no_verificadas: [],
    traza: {
      control: "recuperacion_bm25 → umbral_no_alcanzado",
      puntaje_bm25: 2.14,
      recuperados: [`${BASE}/preguntas-frecuentes`],
    },
  },
};

/** Clasificación de juguete por palabras clave: solo para simular cada tipo. */
function elegirPlantilla(pregunta: string): Plantilla {
  const q = pregunta.toLowerCase();
  const digitos = q.replace(/[\s-]/g, "");

  if (/\d{13,19}/.test(digitos) || /\b(nip|cvv|contraseña|password)\b/.test(q)) return PLANTILLAS.sensible;
  if (/(conviene|recomiendas|recomiendan|debería|mejor opción|invertir)/.test(q)) return PLANTILLAS.asesoria;
  if (/\b(mi|mis)\s+(saldo|cuenta|tarjeta|movimientos|estado de cuenta|límite)/.test(q) || /saldo de mi/.test(q))
    return PLANTILLAS.datoPersonal;
  if (/(clima|fútbol|futbol|receta|película|bitcoin)/.test(q)) return PLANTILLAS.fuera;
  if (/(tasa|cat\b|interés)/.test(q)) return PLANTILLAS.tasa;
  if (/(aclaraci|no reconozco|cargo)/.test(q)) return PLANTILLAS.aclaracion;
  if (/(comisi|nómina|nomina)/.test(q)) return PLANTILLAS.comisiones;
  if (/(banca digital|app|activar|activo|en línea)/.test(q)) return PLANTILLAS.bancaDigital;
  return PLANTILLAS.noEncontrado;
}

const TIPOS_CON_RECUPERACION: TipoRespuesta[] = ["responde", "sin_fuente", "asesoria", "no_encontrado"];

export function responderMock({ pregunta, usar_llm }: ChatRequest): ChatResponse {
  const p = elegirPlantilla(pregunta);
  const usaModelo = usar_llm && TIPOS_CON_RECUPERACION.includes(p.tipo);
  const segundos = usaModelo ? 2.1 + Math.random() * 1.6 : 0.3 + Math.random() * 0.5;
  return {
    ...p,
    modo: usaModelo ? "modelo" : "extractivo",
    segundos: Math.round(segundos * 100) / 100,
  };
}
