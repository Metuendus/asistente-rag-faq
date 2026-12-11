"""Ejecuta el agente ADK de forma síncrona y devuelve el mismo formato que motor.responder."""
import asyncio
import json
import threading
import time
import uuid

from google.adk.runners import InMemoryRunner
from google.genai import types

import motor
from agente.agent import root_agent

APP = "asistente_banamex"
_RUNNER = InMemoryRunner(agent=root_agent, app_name=APP)
# Un solo event loop de fondo: Streamlit llama desde hilos distintos y los clientes HTTP asíncronos
# quedan ligados al loop donde se crearon.
_LOOP = asyncio.new_event_loop()
threading.Thread(target=_LOOP.run_forever, daemon=True).start()


async def _correr(pregunta, sesion_id):
    sesiones = _RUNNER.session_service
    sesion = await sesiones.get_session(app_name=APP, user_id="demo", session_id=sesion_id)
    if sesion is None:
        sesion = await sesiones.create_session(app_name=APP, user_id="demo", session_id=sesion_id)
    texto = ""
    mensaje = types.Content(role="user", parts=[types.Part(text=pregunta)])
    async for evento in _RUNNER.run_async(user_id="demo", session_id=sesion_id, new_message=mensaje):
        if evento.is_final_response() and evento.content and evento.content.parts:
            texto = "".join(p.text or "" for p in evento.content.parts)
    sesion = await sesiones.get_session(app_name=APP, user_id="demo", session_id=sesion_id)
    return texto, dict(sesion.state)


def responder_con_adk(pregunta, sesion_id=None):
    t0 = time.time()
    texto, estado = asyncio.run_coroutine_threadsafe(
        _correr(pregunta, sesion_id or str(uuid.uuid4())), _LOOP).result(timeout=90)
    datos = json.loads(texto)
    frag = estado.get("fragmentos", [])
    fuentes = [motor.Fragmento(0, f["url"], f["titulo"], f["fecha"], f["texto"])
               for f in (frag[i - 1] for i in datos.get("fuentes", []) if 1 <= i <= len(frag))]
    tipo = datos["tipo"]
    if tipo == "responde" and not fuentes:
        tipo = "sin_fuente"
    return {
        "tipo": tipo, "respuesta": datos["respuesta"], "fuentes": fuentes,
        "puntaje": estado.get("puntaje_bm25", 0.0),
        "cifras_no_verificadas": estado.get("cifras_no_verificadas", []) if estado.get("control") == "modelo" else [],
        "segundos": round(time.time() - t0, 2), "modo": f"ADK · {motor.MODELO}",
        "recuperados": [motor.Fragmento(0, u, "", "", "") for u in estado.get("recuperados", [])],
        "control": estado.get("control"),
    }
