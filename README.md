# Prototipo · Asistente virtual con contenido público de banamex.com

> Ejercicio de evaluación. No es un canal oficial de Banamex.

## Cómo correrlo ([uv](https://docs.astral.sh/uv/) y Node 20+)

```bash
uv sync
export ANTHROPIC_API_KEY=$(gcloud secrets versions access latest --secret=anthropic-api-key)  # o tu key; sin key responde en modo sin LLM
./iniciar.sh   # backend en :8000 y frontend en http://localhost:3000
```

Sin uv: `pip install -r requirements.txt` (Python 3.11+) y el mismo `./iniciar.sh`.

## Arquitectura

```
Next.js (web/)  ──/api──▶  FastAPI (api.py)  ──▶  motor.responder
                                                    ├─ reglas deterministas: datos sensibles, umbral BM25
                                                    └─ agente ADK (agente/)
                                                         before_model_callback: guarda + BM25 + fuentes como JSON
                                                         modelo: Claude Haiku 5.5 vía LiteLLM
                                                         after_model_callback: valida JSON (Pydantic) + verifica cifras
```

Cada control queda en el estado de la sesión de ADK (`control`, `puntaje_bm25`, `recuperados`, `json_valido`, `cifras_no_verificadas`). Para ver la traza de cada paso: `uv run adk web .` y abrir el agente `agente`.

Plan B sin ADK (SDK de Anthropic directo, salida con JSON Schema): `ASISTENTE_MOTOR=api ./iniciar.sh`.

## Contenido

| Archivo | Qué es |
|---|---|
| `web/` | Interfaz de chat en Next.js: aviso de «no oficial», fuentes con fecha, tipo de respuesta, verificación de cifras y detalle técnico |
| `pyproject.toml`, `uv.lock` | Dependencias de Python (uv); `requirements.txt` para pip |
| `api.py` | API (FastAPI): `POST /api/chat`, `GET /api/alcance` |
| `agente/` | Agente de Google ADK con los controles como callbacks y el runner con memoria por sesión |
| `motor.py` | Búsqueda BM25, reglas de datos sensibles, instrucciones del modelo, verificación de cifras y modo sin LLM |
| `recolectar.py` | Descarga del sitio: sitemap, robots.txt, 2.5 s entre descargas y copia local |
| `datos/urls_usadas.csv` | URLs con fecha y hora de descarga y estado |
| `datos/paginas.jsonl` | Texto extraído de cada página usada (URL, título, fecha y texto) |
| `datos/html/` | Copia local del HTML descargado (gzip) |
| `promptfooconfig.yaml` | Evaluación con promptfoo: graders deterministas + juez LLM (Sonnet 5.5) |
| `evaluacion/` | Preguntas (CSV), proveedor y aserciones de promptfoo, benchmark de recuperación, resultados y su exportación a XLSX |
| `docs/nota-de-diseno.pptx` | Nota de diseño en 5 slides: alcance, arquitectura, decisiones, evaluación, riesgos y producción |
| `docs/bitacora.md` | Supuestos, atajos, uso de IA, tiempo y modelo |

## Llave del modelo en Secret Manager

La llave no se guarda en archivos locales. Se crea una vez en Secret Manager y se lee al arrancar:

```bash
gcloud services enable secretmanager.googleapis.com
read -s KEY && printf %s "$KEY" | gcloud secrets create anthropic-api-key --data-file=- --replication-policy=automatic && unset KEY
export ANTHROPIC_API_KEY=$(gcloud secrets versions access latest --secret=anthropic-api-key)
```

Usa el proyecto activo de `gcloud` (o agrega `--project=TU_PROYECTO`). `read -s` evita que la llave quede en el historial de la terminal.

## Evaluación

```bash
npx promptfoo@latest eval -o evaluacion/resultados.html -o evaluacion/resultados.json
uv run python evaluacion/exportar_xlsx.py   # resultados_preguntas_prueba.xlsx a partir de resultados.json
uv run python evaluacion/recuperacion_faq.py   # recuperación sin LLM sobre las 1,163 FAQ del sitio
```

Para volver a descargar el contenido: `uv run python recolectar.py` (≈20 min). Modelo por defecto: `claude-haiku-5-5` (cambiar con `ASISTENTE_MODELO`).
