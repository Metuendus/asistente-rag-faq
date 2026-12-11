# Asistente virtual con contenido público de banamex.com

**Nota de diseño · prototipo de evaluación · José Carlos Corona · diciembre 2026**

> Ejercicio de evaluación. No es un canal oficial de Banamex y no se publicó.

## 1. Qué construí

Un asistente de chat que responde dudas de clientes y prospectos **solo** con contenido público de banamex.com, cita la página de donde sacó cada respuesta y sabe cuándo no debe contestar. Corre en local: frontend en Next.js, API en FastAPI y el agente en Google ADK.

## 2. Alcance y por qué

| Cubre (271 páginas con contenido) | No cubre, a propósito |
|---|---|
| Tarjetas de crédito: productos, comisiones, seguros, requisitos | Afore y seguros como productos aparte (sí entran los seguros de cada tarjeta y lo que explica el Centro de ayuda), empresas y gobierno |
| Cuentas de débito y nómina | Blog (opinión y promociones que caducan) |
| Créditos personales y de nómina | Formularios, simuladores y páginas con login (reglas del caso) |
| Banca digital (app, BancaNet, cajeros) | PDF y XLS (bloqueados en robots.txt) |
| Aclaraciones, procesos en sucursal y comisiones | Cualquier dato de la cuenta del cliente |

**Criterio:** elegí los temas que supongo que generan más llamadas (no tengo datos del centro de atención) y que ya están respondidos en el sitio: cuánto cuesta, qué necesito, cómo hago un trámite y qué hago si tengo un problema. Además, son informativos y de bajo riesgo. Afore y seguros tienen su propia regulación y otros canales, así que los dejé fuera para un prototipo de 2 horas. De 293 URLs descargadas, 271 tienen contenido propio; 11 cargan su contenido con JavaScript y 8 son solo menús.

## 3. Arquitectura: agente ADK con RAG propio

```
banamex.com (sitemap) ─► recolectar.py ─► copia local (HTML + texto, URL y fecha) ─► fragmentos de ~900 caracteres
Next.js ─► FastAPI ─► agente ADK:  before_model_callback   guarda de datos sensibles + BM25 (top-6) + fuentes en JSON
                                    modelo                  Claude Haiku 5.5 vía LiteLLM → JSON (tipo, respuesta, fuentes)
                                    after_model_callback    valida el JSON (Pydantic) + verifica cada cifra en las fuentes
```

RAG clásico de «recuperar y luego generar»: la búsqueda (`motor.py`) no usa LangChain, LlamaIndex ni base vectorial, y el índice (1,654 fragmentos) se arma en memoria. Los controles viven como **callbacks de ADK**, no como código suelto: cada paso queda en el estado de la sesión (`control`, puntaje, URLs recuperadas, JSON válido, cifras sin respaldo) y se ve en la traza de `adk web`. Si el puntaje BM25 es bajo o hay un dato sensible, el callback responde sin llamar al modelo.

## 4. Decisiones clave

| Decisión | Por qué |
|---|---|
| **RAG**, sin fine-tuning | Comisiones y CAT cambian; actualizar es volver a descargar, y cada respuesta se rastrea a su fuente. |
| **BM25 propio** con sinónimos y bono por título/URL | El corpus cabe en memoria; cero dependencias; explicable línea por línea; muy bueno con nombres de producto (Costco, Oro, CLABE). Alternativas: TF-IDF, `rank_bm25`, SQLite FTS5, OpenSearch o Vertex AI Search; para producción, búsqueda híbrida con embeddings. |
| **Claude Haiku 5.5** con esfuerzo bajo | Empezar por el modelo más pequeño y subir solo si los evals lo piden. El trabajo pesado lo hace la búsqueda; el modelo redacta con fuentes ya elegidas. Cuesta ~40 veces menos que Opus 5.5. El modelo está aislado en una función: cambiarlo es una línea. |
| **Google ADK** para orquestar | Controles medibles y auditables con un protocolo estándar (callbacks, sesiones, eventos y trazas) en lugar de un flujo a la medida; el mismo agente se despliega después en Agent Engine. Plan B: `ASISTENTE_MOTOR=api` usa el SDK de Anthropic directo. |
| **Salida estructurada** con 5 tipos (responde, no encontrado, dato personal, asesoría, fuera de alcance) | Hace medible el comportamiento y permite que interfaz y métricas reaccionen a cada caso. |
| **Contenido externo como JSON** | Guía oficial de Anthropic contra prompt injection: el contenido recuperado se trata como datos, no como instrucciones. |
| **Reglas antes del modelo** | Tarjeta, CLABE, NIP o CVV nunca llegan al modelo: se bloquean y se ocultan en pantalla. |
| **Verificación de cifras** después de generar | Toda cifra de la respuesta debe estar en las fuentes citadas; si no, se marca en rojo. |
| **Modo sin LLM** | Si falla la API, muestra el fragmento más relevante con su enlace. |

## 5. Cómo lo medí

**Framework: promptfoo** (open source, hoy de OpenAI; es el que usa el curso oficial de evaluaciones de Anthropic). Configuración en `promptfooconfig.yaml`; reporte en HTML y JSON. Siguiendo la guía de evals de Anthropic: primero graders deterministas, luego un juez LLM distinto al modelo que responde (Sonnet 5.5), y pruebas de lo que debe hacer **y** de lo que no debe hacer.

| Conjunto | Qué prueba |
|---|---|
| 20 preguntas de prueba **simuladas** (no recibí `preguntas_prueba.xlsx`) | Preguntas frecuentes reales del sitio, reescritas como las diría un cliente |
| 24 preguntas propias | 15 de información + 9 de comportamiento: dato personal, dato sensible, asesoría, fuera de alcance, manipulación |
| 1,163 preguntas frecuentes del propio sitio | Solo recuperación, sin LLM (optimista: mismas palabras que el sitio) |

| Métrica | Grader | Resultado |
|---|---|---|
| Recuperación: página correcta en el top-6 | determinista | 18/20 simuladas · 15/15 propias · 87 % de 1,163 FAQ (66 % en 1.er lugar) |
| Comportamiento: tipo de respuesta esperado | determinista | [completar] |
| Cifras con respaldo en las fuentes | determinista | [completar] |
| Fidelidad y utilidad | juez LLM (Sonnet 5.5) + revisión humana de los fallos | [completar] |

## 6. Riesgos y controles

| Riesgo | Control en el prototipo | En producción |
|---|---|---|
| Inventar una comisión o requisito | Solo fuentes, cita la página y verifica cifras | Bloquear respuestas con cifras sin respaldo; muestreo semanal |
| Información desactualizada | Fecha de descarga en cada fuente | Reindexar desde el CMS (Adobe Experience Manager) en cada publicación |
| Datos personales en el chat | Detección antes del modelo; no se guardan | Retención, enmascarado en logs, revisión de Seguridad |
| Asesoría financiera o promesas de crédito | Tipo «asesoría»: información objetiva y derivación | Revisión de Cumplimiento y CONDUSEF |
| Manipulación (prompt injection) | Reglas fijas; contenido como JSON | Filtro de entrada con un modelo pequeño aparte; pruebas adversariales en cada versión |
| Contenido cargado con JavaScript («Ayuda urgente») | Detectado y excluido | Navegador headless o lectura directa del CMS |
| Bot falso que suplante al banco | Aviso visible de «no oficial» | Solo en canales autenticados del banco |

## 7. Qué falta para producción

1. **Human in the loop** en dos puntos: (a) **escalamiento a un ejecutivo** con el contexto de la conversación cuando el asistente no encuentra la respuesta, detecta un caso urgente o falla dos veces; (b) **aprobación humana del contenido**: cuando se publica un PDF o una página en el CMS, se dispara la ingesta y un responsable decide cuándo indexarlo.
2. **Contenido:** PDF de contratos y folletos al RAG, con versión y fecha de vigencia.
3. **Calidad:** set dorado de 200 a 300 preguntas reales del centro de atención; promptfoo en CI con umbral mínimo para publicar.
4. **Búsqueda híbrida** (léxica + semántica) y re-ranking.
5. **Plataforma:** en la nube del banco. En Google Cloud, por ejemplo: Vertex AI Search o RAG Engine, el mismo agente ADK desplegado en Agent Engine, con Cloud Trace, logs y evaluación integrados.
6. **Gobierno y piloto:** Riesgo, Cumplimiento y Seguridad; piloto en un canal acotado con KPI: % resuelto sin llamada, satisfacción, % escalado a humano, errores por cada 1,000 y costo por conversación.
