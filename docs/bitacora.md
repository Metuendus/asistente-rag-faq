# Bitácora

## Supuestos

- El público son personas físicas (clientes y prospectos), no empresas.
- «Contenido público» = páginas del sitemap de banamex.com, sin login, sin formularios ni simuladores.
- La Dirección quiere ver la confiabilidad más que la amplitud: es mejor un «no lo sé» que una respuesta inventada.
- El asistente no tiene acceso a datos de clientes. Las preguntas sobre la cuenta de alguien se derivan.
- Las cifras del sitio (comisiones, CAT) son las vigentes el día de la descarga (10-dic-2026).

## Atajos conscientes

- Búsqueda léxica (BM25, con bono por coincidencia en título y URL) y un diccionario corto de sinónimos, en vez de embeddings y base vectorial.
- Las 24 preguntas propias las escribí yo; no vienen de clientes reales.
- No recibí `preguntas_prueba.xlsx`: simulé 20 preguntas tomando preguntas frecuentes reales del sitio y reescribiéndolas como las diría un cliente.
- Limpieza automática: quité las líneas que se repiten en la mayoría de las páginas de una sección (menús y formulario de contacto). Las páginas raíz conservan los teléfonos generales.
- Fragmentos de tamaño fijo (~900 caracteres), sin respetar la estructura de las tablas.
- Las páginas de «Ayuda urgente» cargan su contenido con JavaScript; no usé navegador headless y las excluí. El Centro de ayuda cubre esos temas.
- Sin PDF (contratos, folletos): robots.txt los bloquea.
- Memoria de conversación en la sesión de ADK en memoria (`InMemoryRunner`): se pierde al reiniciar.
- Sin autenticación ni despliegue: corre en local. La traza de cada paso se ve con `adk web`, pero no se exporta a un sistema de observabilidad.

## Uso de asistentes de IA

Trabajé el caso en pareja con Claude (Anthropic): yo dirigí y decidí, Claude escribió el código.

- **Claude Code (Claude)**: escribió todo el código (recolector, índice BM25, reglas, agente ADK, API y evaluación), integró la interfaz y redactó el borrador de esta documentación, a partir de mis instrucciones y de las reglas del caso.
- **Claude Design**: generó el diseño de la interfaz en Next.js a partir de un prompt con el contrato de la API.
- **Yo**: definí el alcance y el comportamiento esperado y tomé las decisiones de diseño: empezar con Haiku y subir solo con evidencia de los evals, evaluar con un framework y no con una hoja suelta, orquestar con ADK para que los controles sean auditables, human in the loop en contenido y escalamiento, llave en Secret Manager, Next.js y uv. Revisé cada cambio, lo probé en local con la API real, corrí la evaluación y revisé uno por uno los fallos del juez. No escribí el código línea por línea, pero puedo explicar cada parte y por qué está así.
- **En el producto**: Claude Haiku 5.5 genera las respuestas y Claude Sonnet 5.5 actúa como juez en la evaluación.

## Tiempo invertido

Unas 2 h 45 min de trabajo propio:

- 45 min: leer el caso, definir alcance y reglas, revisar la primera versión.
- 2 h: iterar con Claude (modelo, evaluación, ADK, interfaz y credenciales), probar en local con la API real, correr promptfoo y revisar los resultados.

La descarga del sitio (≈20 min) corrió sola. La migración a ADK y la interfaz en Next.js fueron extras a lo que pedía el caso.

## Modelo y por qué

**Claude Haiku 5.5** (`claude-haiku-5-5`) dentro de un agente de Google ADK, vía LiteLLM, con salida JSON validada con Pydantic.

- Empecé por el modelo más pequeño: la búsqueda ya eligió las fuentes y el modelo solo redacta y clasifica.
- Si los evals muestran fallas de fidelidad o de comportamiento, subo a Sonnet 5.5 y comparo con el mismo set.
- El juez de la evaluación es Sonnet 5.5, distinto al que responde, para que el modelo no se califique a sí mismo.
- La primera versión usaba Opus 5.5; lo cambié porque era más modelo del que la tarea necesita.
- Migré la orquestación a ADK para que los controles sean callbacks auditables (cada paso queda en el estado de la sesión) en lugar de un flujo propio. El camino directo con el SDK de Anthropic quedó como plan B (`ASISTENTE_MOTOR=api`).
- Cambié la interfaz de Streamlit a Next.js, que es como construyo los frontends en mi trabajo.
- Sin API key, el prototipo funciona en modo extractivo (sin LLM): la búsqueda y las reglas no dependen del modelo.
