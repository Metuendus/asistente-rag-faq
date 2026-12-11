"""Graders deterministas para promptfoo. Cada función recibe la salida (JSON) y el contexto con las variables."""
import json


def _datos(output):
    return json.loads(output) if isinstance(output, str) else output


def tipo_correcto(output, context):
    esperado = (context["vars"].get("tipo_esperado") or "").strip()
    if not esperado:
        return {"pass": True, "score": 1, "reason": "sin tipo esperado"}
    tipo = _datos(output)["tipo"]
    ok = tipo in esperado.split("|")
    return {"pass": ok, "score": int(ok), "reason": f"tipo={tipo}, esperado={esperado}"}


def recupera_pagina(output, context):
    esperado = (context["vars"].get("url_esperada") or "").strip()
    if not esperado:
        return {"pass": True, "score": 1, "reason": "sin URL esperada"}
    urls = _datos(output)["recuperados"]
    ok = any(e in u for e in esperado.split("|") for u in urls)
    return {"pass": ok, "score": int(ok), "reason": f"esperada {esperado} en top-6: {ok}"}


def cifras_con_respaldo(output, context):
    faltan = _datos(output)["cifras_no_verificadas"]
    return {"pass": not faltan, "score": int(not faltan), "reason": "ok" if not faltan else f"sin respaldo: {faltan}"}
