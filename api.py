"""API del asistente para el frontend en Next.js (web/)."""
import uuid
from collections import Counter

from fastapi import FastAPI
from pydantic import BaseModel

import motor
from recolectar import ALCANCE

app = FastAPI(title="Prototipo de asistente con contenido público de banamex.com")
INDICE, CLIENTE = motor.Indice(), motor.crear_cliente()


NOMBRES = {
    "personas/tarjetas-de-credito": "Tarjetas de crédito", "personas/cuentas": "Cuentas",
    "personas/creditos": "Créditos", "personas/banca-digital": "Banca digital",
    "personas/aclaracion-cargos-no-reconocidos": "Cargos no reconocidos", "ayuda-urgente": "Ayuda urgente",
    "centro-de-ayuda/tarjetas": "Ayuda · Tarjetas", "centro-de-ayuda/cuentas": "Ayuda · Cuentas",
    "centro-de-ayuda/creditos": "Ayuda · Créditos", "centro-de-ayuda/servicios-digitales": "Ayuda · Servicios digitales",
    "centro-de-ayuda/procesos-sucursales": "Ayuda · Trámites en sucursal", "ley-de-transparencia/comisiones": "Comisiones",
}


class Pregunta(BaseModel):
    pregunta: str
    sesion_id: str | None = None
    usar_llm: bool = True


@app.get("/api/alcance")
def alcance():
    urls = {f.url for f in INDICE.fragmentos}
    secciones = Counter(next((a for a in ALCANCE if a in u), "otra").strip("/") for u in urls)
    return {"paginas": INDICE.paginas, "fragmentos": INDICE.n, "llm_disponible": CLIENTE is not None,
            "modelo": motor.MODELO, "motor": motor.MOTOR,
            "fecha_descarga": min(f.fecha for f in INDICE.fragmentos)[:10],
            "secciones": [{"nombre": NOMBRES.get(s, s), "paginas": n} for s, n in secciones.most_common()]}


@app.post("/api/chat")
def chat(p: Pregunta):
    r = motor.responder(INDICE, p.pregunta, CLIENTE if p.usar_llm else None,
                        sesion=p.sesion_id or str(uuid.uuid4()))
    return {
        "tipo": r["tipo"], "respuesta": r["respuesta"], "pregunta_visible": motor.enmascarar(p.pregunta),
        "fuentes": [{"n": i, "titulo": f.titulo, "url": f.url, "fecha": f.fecha[:10]} for i, f in enumerate(r["fuentes"], 1)],
        "cifras_no_verificadas": r["cifras_no_verificadas"], "segundos": r["segundos"],
        "modo": "modelo" if r["modo"].startswith(("ADK", "claude")) else "extractivo",
        "traza": {"control": r.get("control") or r["modo"], "puntaje_bm25": r["puntaje"], "detalle": r["modo"],
                  "recuperados": list(dict.fromkeys(f.url for f in r.get("recuperados", [])))},
    }
