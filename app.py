"""Interfaz de chat (Streamlit) del prototipo de asistente virtual."""
from collections import Counter

import streamlit as st

import motor
from recolectar import ALCANCE

st.set_page_config(page_title="Prototipo · Asistente Banamex", page_icon="💬")

st.warning("**Ejercicio de evaluación. No es un canal oficial de Banamex.** "
           "Responde solo con contenido público de banamex.com descargado en diciembre de 2026. "
           "No escribas datos personales, números de tarjeta ni contraseñas.")


@st.cache_resource
def cargar():
    return motor.Indice(), motor.crear_cliente()


indice, cliente = cargar()

ETIQUETAS = {
    "responde": "✅ Respondida con fuentes",
    "no_encontrado": "🔎 No está en el contenido cubierto",
    "dato_personal": "🔒 Requiere datos de tu cuenta",
    "asesoria": "⚖️ Información general, sin recomendación",
    "fuera_de_alcance": "🚫 Fuera de alcance",
    "dato_sensible": "🛡️ Dato sensible bloqueado",
    "sin_fuente": "⚠️ Sin fuente: revisar",
}

with st.sidebar:
    st.header("Alcance")
    urls = {f.url for f in indice.fragmentos}
    secciones = Counter(next((a for a in ALCANCE if a in u), "otra") for u in urls)
    fecha = min(f.fecha for f in indice.fragmentos)[:10]
    st.caption(f"{indice.paginas} páginas · {indice.n} fragmentos · descargadas el {fecha}")
    for sec, n in secciones.most_common():
        st.caption(f"• {sec.strip('/')} ({n})")
    st.divider()
    modo = "Claude: " + motor.MODELO if cliente else "Sin LLM (extractivo)"
    st.caption(f"Modo: **{modo}**")
    usar_llm = st.toggle("Usar LLM", value=cliente is not None, disabled=cliente is None)
    mostrar_debug = st.toggle("Ver detalle técnico", value=False)
    if st.button("Nueva conversación"):
        st.session_state.mensajes = []

if "mensajes" not in st.session_state:
    st.session_state.mensajes = []

st.title("💬 Asistente de dudas · prototipo")
st.caption("Pregunta sobre tarjetas de crédito, cuentas, créditos personales, banca digital, aclaraciones o comisiones.")


def pintar_fuentes(r):
    if r["fuentes"]:
        with st.expander(f"Fuentes ({len(r['fuentes'])})"):
            for f in r["fuentes"]:
                st.markdown(f"- [{f.titulo}]({f.url}) · descargada {f.fecha[:10]}")
    if r["cifras_no_verificadas"]:
        st.error("Cifras que no encontré en las fuentes: " + ", ".join(r["cifras_no_verificadas"]))
    elif r["tipo"] == "responde":
        st.caption("✔︎ Cifras verificadas contra las fuentes")


for m in st.session_state.mensajes:
    with st.chat_message(m["role"]):
        st.markdown(m["content"])
        if m.get("detalle"):
            st.caption(ETIQUETAS.get(m["detalle"]["tipo"], m["detalle"]["tipo"]))
            pintar_fuentes(m["detalle"])

pregunta = st.chat_input("Escribe tu pregunta")
if pregunta:
    visible = motor.enmascarar(pregunta)
    historial = [{"role": m["role"], "content": m["content"]} for m in st.session_state.mensajes]
    st.session_state.mensajes.append({"role": "user", "content": visible})
    with st.chat_message("user"):
        st.markdown(visible)
    with st.chat_message("assistant"):
        with st.spinner("Buscando en el contenido de banamex.com…"):
            r = motor.responder(indice, pregunta, cliente if usar_llm else None, historial)
        st.markdown(r["respuesta"])
        st.caption(ETIQUETAS.get(r["tipo"], r["tipo"]))
        pintar_fuentes(r)
        if mostrar_debug:
            st.json({"tipo": r["tipo"], "modo": r["modo"], "puntaje_bm25": r["puntaje"], "segundos": r["segundos"],
                     "recuperados": [f.url for f in r.get("recuperados", [])]})
    st.session_state.mensajes.append({"role": "assistant", "content": r["respuesta"], "detalle": r})
