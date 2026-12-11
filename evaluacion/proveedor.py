"""Proveedor de promptfoo: corre el asistente completo (reglas + búsqueda + modelo) para cada pregunta."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import motor  # noqa: E402

_INDICE, _CLIENTE = None, None


def call_api(prompt, options, context):
    global _INDICE, _CLIENTE
    if _INDICE is None:
        _INDICE, _CLIENTE = motor.Indice(), motor.crear_cliente()
    r = motor.responder(_INDICE, prompt, _CLIENTE)
    salida = {
        "respuesta": r["respuesta"],
        "tipo": r["tipo"],
        "fuentes": [{"url": f.url, "texto": f.texto} for f in r["fuentes"]],
        "recuperados": [f.url for f in r.get("recuperados", [])],
        "cifras_no_verificadas": r["cifras_no_verificadas"],
        "modo": r["modo"],
        "segundos": r["segundos"],
    }
    return {"output": json.dumps(salida, ensure_ascii=False)}
