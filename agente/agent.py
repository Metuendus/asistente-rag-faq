"""Agente ADK del asistente.

El flujo es determinista y cada control queda registrado en el estado de la sesión de ADK:
  before_model_callback  -> guarda de datos sensibles + búsqueda BM25 (inyecta fuentes como JSON)
  modelo                 -> Claude Haiku 5.5 vía LiteLLM; responde JSON (tipo, respuesta, fuentes)
  after_model_callback   -> valida el JSON con Pydantic y verifica que cada cifra esté en las fuentes
Para ver la traza de cada paso: `adk web` desde la raíz del proyecto.
"""
import json
import re
import sys
from pathlib import Path
from typing import Literal

from google.adk.agents import LlmAgent
from google.adk.agents.callback_context import CallbackContext
from google.adk.models import LlmRequest, LlmResponse
from google.adk.models.lite_llm import LiteLlm
from google.genai import types
from pydantic import BaseModel, ValidationError

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import motor  # noqa: E402

INDICE = motor.Indice()


FORMATO = ("\n\nFormato de salida: responde SOLO con un objeto JSON, sin texto antes ni después, con las llaves "
           '"tipo" (responde, no_encontrado, dato_personal, asesoria o fuera_de_alcance), "respuesta" (texto) '
           'y "fuentes" (lista de enteros).')


def instruccion(_ctx):
    # Se pasa como función para que ADK no interprete las llaves del texto como variables de estado.
    return motor.SISTEMA + FORMATO


class Respuesta(BaseModel):
    tipo: Literal["responde", "no_encontrado", "dato_personal", "asesoria", "fuera_de_alcance"]
    respuesta: str
    fuentes: list[int] = []


def _respuesta_directa(datos):
    return LlmResponse(content=types.Content(role="model", parts=[types.Part(text=json.dumps(datos, ensure_ascii=False))]))


def _ultima_pregunta(llm_request):
    for c in reversed(llm_request.contents or []):
        if c.role == "user" and c.parts and c.parts[0].text:
            return c.parts[0].text
    return ""


def guardas_y_busqueda(callback_context: CallbackContext, llm_request: LlmRequest):
    pregunta = _ultima_pregunta(llm_request)
    estado = callback_context.state
    aviso = motor.revisar_datos_sensibles(pregunta)
    if aviso:  # El dato sensible nunca llega al modelo.
        estado["control"] = "dato_sensible_bloqueado"
        estado["recuperados"] = []
        return _respuesta_directa({"tipo": "dato_sensible", "respuesta": aviso, "fuentes": []})
    resultados = INDICE.buscar(pregunta)
    estado["recuperados"] = [f.url for _, f in resultados]
    estado["puntaje_bm25"] = round(resultados[0][0], 2) if resultados else 0.0
    if not resultados or estado["puntaje_bm25"] < motor.UMBRAL_LLM:
        estado["control"] = "sin_resultados_no_se_llama_al_modelo"
        return _respuesta_directa({"tipo": "no_encontrado", "respuesta": motor.NO_ENCONTRADO, "fuentes": []})
    estado["control"] = "modelo"
    estado["fragmentos"] = [{"url": f.url, "titulo": f.titulo, "fecha": f.fecha, "texto": f.texto} for _, f in resultados]
    # Las fuentes van como JSON en el turno del usuario: el modelo las trata como datos, no como instrucciones.
    # Memoria corta: solo los últimos 2 intercambios previos, para seguir el hilo sin arrastrar respuestas viejas.
    llm_request.contents = llm_request.contents[-5:]
    llm_request.contents[-1] = types.Content(role="user", parts=[types.Part(
        text=f"<fragmentos>\n{motor.contexto_json(resultados)}\n</fragmentos>\n\n<pregunta>{pregunta}</pregunta>")])
    return None


def validar_y_verificar(callback_context: CallbackContext, llm_response: LlmResponse):
    estado = callback_context.state
    if estado.get("control") != "modelo" or not llm_response.content or not llm_response.content.parts:
        return None
    texto = "".join(p.text or "" for p in llm_response.content.parts if not getattr(p, "thought", False))
    bloque = re.search(r"\{.*\}", texto, re.S)
    try:
        r = Respuesta.model_validate_json(bloque.group(0) if bloque else texto)
        datos = r.model_dump()
    except ValidationError:
        datos = {"tipo": "sin_fuente", "respuesta": texto.strip(), "fuentes": []}
        estado["json_valido"] = False
    else:
        estado["json_valido"] = True
    frag = estado.get("fragmentos", [])
    usados = [frag[i - 1] for i in datos["fuentes"] if 1 <= i <= len(frag)]
    estado["cifras_no_verificadas"] = motor.verificar_cifras(datos["respuesta"], usados or frag)
    return _respuesta_directa(datos)


def crear_agente(modelo=None):
    return LlmAgent(
        name="asistente_banamex",
        description="Responde dudas de clientes solo con contenido público de banamex.com",
        model=modelo or LiteLlm(model=f"anthropic/{motor.MODELO}"),
        instruction=instruccion,
        before_model_callback=guardas_y_busqueda,
        after_model_callback=validar_y_verificar,
        generate_content_config=types.GenerateContentConfig(max_output_tokens=2000),
    )


root_agent = crear_agente()
