# Prototipo · Asistente virtual con contenido público de banamex.com

> Ejercicio de evaluación. No es un canal oficial de Banamex.

## Cómo correrlo (Python 3.10+)

```bash
pip install -r requirements.txt
export ANTHROPIC_API_KEY=tu_key   # opcional: sin key funciona en modo sin LLM
streamlit run app.py
```

## Contenido de la carpeta

| Archivo | Qué es |
|---|---|
| `app.py` | Interfaz de chat (Streamlit) con aviso de «no oficial», fuentes y etiqueta del tipo de respuesta |
| `motor.py` | Búsqueda BM25, reglas de datos sensibles, llamada a Claude con salida JSON y verificación de cifras |
| `recolectar.py` | Descarga del sitio: sitemap, robots.txt, 2.5 s entre descargas y copia local |
| `datos/urls_usadas.csv` | Lista de URLs con fecha y hora de descarga y estado |
| `datos/paginas.jsonl` | Texto extraído de cada página usada (URL, título, fecha y texto) |
| `datos/html/` | Copia local del HTML descargado (gzip) |
| `promptfooconfig.yaml` | Evaluación con promptfoo: graders deterministas + juez LLM (Sonnet 5.5) |
| `evaluacion/` | Preguntas (CSV), proveedor y aserciones de promptfoo, benchmark de recuperación y resultados |
| `docs/nota-de-diseno.pdf` | Arquitectura, decisiones, riesgos y pasos a producción |
| `docs/bitacora.md` | Supuestos, atajos, uso de IA, tiempo y modelo |

## Evaluación

```bash
npx promptfoo@latest eval -o evaluacion/resultados.html -o evaluacion/resultados.json   # requiere Node 20+
python evaluacion/recuperacion_faq.py                                                    # recuperación sin LLM, 1,163 FAQ del sitio
```

Para volver a descargar el contenido: `python recolectar.py` (≈20 min). Modelo por defecto: `claude-haiku-5-5` (cambiar con `ASISTENTE_MODELO`).
