# Bitácora

> Borrador. José Carlos: ajusta lo que no sea exacto antes de enviarlo, sobre todo el tiempo y el uso de IA.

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
- Historial de conversación corto (últimos 4 turnos) y sin persistencia.
- Sin autenticación, logs ni despliegue: corre en local.

## Uso de asistentes de IA

- **Claude (Anthropic) como asistente de programación**: generó la primera versión del código (recolector, índice, reglas, interfaz y evaluación) y el borrador de esta documentación a partir del alcance y las reglas del caso.
- **Yo**: [ajustar] definí el alcance y el comportamiento esperado, revisé y probé el código, corrí la evaluación y revisé las respuestas a mano.
- **En el producto**: Claude Haiku 5.5 genera las respuestas y Claude Sonnet 5.5 actúa como juez en la evaluación.

## Tiempo invertido

[completar con el tiempo real]

## Modelo y por qué

**Claude Haiku 5.5** (`claude-haiku-5-5`) vía la API de Anthropic, con esfuerzo bajo y salida JSON estricta.
- Empecé por el modelo más pequeño: la búsqueda ya eligió las fuentes y el modelo solo redacta y clasifica.
- Si los evals muestran fallas de fidelidad o de comportamiento, subo a Sonnet 5.5 y comparo con el mismo set.
- El juez de la evaluación es Sonnet 5.5, distinto al que responde, para que el modelo no se califique a sí mismo.
- La primera versión usaba Opus 5.5; lo cambié porque era más modelo del que la tarea necesita.
- Sin API key, el prototipo funciona en modo extractivo (sin LLM): la búsqueda y las reglas no dependen del modelo.
