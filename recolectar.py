"""Recolecta páginas públicas de banamex.com dentro del alcance definido.

Respeta robots.txt, espera >= 2 s entre descargas y guarda copia local
(HTML comprimido + texto extraído) con URL y fecha de descarga.
"""
import csv
import gzip
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
import time
import urllib.robotparser
from datetime import datetime, timezone
from pathlib import Path

import requests
from bs4 import BeautifulSoup

BASE = "https://www.banamex.com"
UA = "Mozilla/5.0 (compatible; prototipo-evaluacion/1.0)"
PAUSA_S = 2.5
DATOS = Path(__file__).parent / "datos"

ALCANCE = [
    "/personas/tarjetas-de-credito",
    "/personas/cuentas",
    "/personas/creditos",
    "/personas/banca-digital",
    "/personas/aclaracion-cargos-no-reconocidos",
    "/ayuda-urgente",
    "/centro-de-ayuda/tarjetas",
    "/centro-de-ayuda/cuentas",
    "/centro-de-ayuda/creditos",
    "/centro-de-ayuda/servicios-digitales",
    "/centro-de-ayuda/procesos-sucursales",
    "/ley-de-transparencia/comisiones",
]
# Páginas que son formularios, registros o resultados de solicitud: fuera por las reglas del caso.
EXCLUIR = re.compile(r"(formulario|registro|resultado-solicitud|/qr$|solicita-tu-tarjeta|simulador|cotiza)")


def urls_en_alcance():
    xml = requests.get(f"{BASE}/sitemap.xml", headers={"User-Agent": UA}, timeout=30).text
    urls = re.findall(r"<loc>([^<]+)</loc>", xml)
    elegidas = []
    for u in urls:
        ruta = u.replace(BASE, "")
        if any(ruta == p or ruta.startswith(p + "/") for p in ALCANCE) and not EXCLUIR.search(ruta):
            elegidas.append(u)
    return sorted(set(elegidas))


def extraer_texto(html):
    sopa = BeautifulSoup(html, "lxml")
    for tag in sopa(["script", "style", "noscript", "form", "nav", "header", "footer", "svg", "iframe"]):
        tag.decompose()
    titulo = (sopa.title.get_text(strip=True) if sopa.title else "").replace(" | Banamex", "")
    raiz = sopa.find("main") or sopa.body or sopa
    lineas = [l.strip() for l in raiz.get_text("\n").splitlines()]
    lineas = [l for l in lineas if l and l not in {"Ver información", "Regresar", "Campo inválido o vacío", "*"}]
    return titulo, "\n".join(lineas)


def es_util(titulo, texto):
    if "Error 404" in titulo or len(texto) < 200:
        return False, "sin contenido útil"
    # Páginas que cargan su contenido con JavaScript: solo traen el menú.
    if "Selecciona el tema de tu interés en nuestro menú" in texto and len(texto) < 1000:
        return False, "contenido cargado con JavaScript (no capturado)"
    return True, ""


def quitar_plantilla(paginas, umbral=0.5):
    """Quita líneas repetidas en la mayoría de las páginas de una sección (menús, formularios de contacto).
    Las páginas raíz de cada sección las conservan, para no perder teléfonos y canales generales."""
    grupos = defaultdict(list)
    for p in paginas:
        grupos["/".join(p["url"].split("/")[3:5])].append(p)
    globales = Counter()
    for p in paginas:
        globales.update(set(p["texto"].split("\n")))
    for miembros in grupos.values():
        locales = Counter()
        for p in miembros:
            locales.update(set(p["texto"].split("\n")))
        repetidas = {l for l, n in globales.items() if n >= umbral * len(paginas)}
        if len(miembros) >= 5:
            repetidas |= {l for l, n in locales.items() if n >= umbral * len(miembros)}
        for p in miembros:
            ruta = p["url"].replace(BASE, "")
            if ruta in ALCANCE:
                continue
            p["texto"] = "\n".join(l for l in p["texto"].split("\n") if l not in repetidas)
    return [p for p in paginas if len(p["texto"]) > 200]


def reprocesar():
    """Vuelve a extraer el texto desde la copia local, sin descargar de nuevo."""
    with open(DATOS / "urls_usadas.csv", encoding="utf-8") as f:
        registro = list(csv.DictReader(f))
    paginas = []
    for r in registro:
        if not r.get("archivo_html"):
            continue
        with gzip.open(DATOS / "html" / r["archivo_html"], "rt", encoding="utf-8") as f:
            titulo, texto = extraer_texto(f.read())
        util, motivo = es_util(titulo, texto)
        r["titulo"], r["caracteres"] = titulo, len(texto)
        r["estado"] = "200" if util else f"200 {motivo}"
        if util:
            paginas.append({"url": r["url"], "titulo": titulo, "fecha_descarga": r["fecha_descarga"], "texto": texto})
    paginas = quitar_plantilla(paginas)
    usadas = {p["url"] for p in paginas}
    for r in registro:
        if r["estado"] == "200" and r["url"] not in usadas:
            r["estado"] = "200 solo menú y formularios (sin contenido propio)"
    guardar(paginas, registro)


def guardar(paginas, registro):
    with open(DATOS / "paginas.jsonl", "w", encoding="utf-8") as f:
        for p in paginas:
            f.write(json.dumps(p, ensure_ascii=False) + "\n")
    campos = ["url", "fecha_descarga", "estado", "titulo", "archivo_html", "caracteres"]
    with open(DATOS / "urls_usadas.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=campos)
        w.writeheader()
        w.writerows(registro)
    print(f"Listo: {len(paginas)} páginas útiles de {len(registro)}")


def main():
    robots = urllib.robotparser.RobotFileParser(f"{BASE}/robots.txt")
    robots.read()
    (DATOS / "html").mkdir(parents=True, exist_ok=True)
    urls = urls_en_alcance()
    print(f"{len(urls)} URLs en alcance")
    paginas, registro = [], []
    for i, url in enumerate(urls, 1):
        if not robots.can_fetch(UA, url):
            registro.append({"url": url, "fecha_descarga": "", "estado": "bloqueada por robots.txt"})
            continue
        fecha = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
        try:
            r = requests.get(url, headers={"User-Agent": UA}, timeout=30)
            estado = r.status_code
        except requests.RequestException as e:
            registro.append({"url": url, "fecha_descarga": fecha, "estado": f"error: {e}"})
            time.sleep(PAUSA_S)
            continue
        titulo, texto = extraer_texto(r.text) if estado == 200 else ("", "")
        util, motivo = es_util(titulo, texto) if estado == 200 else (False, "")
        nombre = hashlib.sha1(url.encode()).hexdigest()[:12] + ".html.gz"
        if estado == 200:
            with gzip.open(DATOS / "html" / nombre, "wt", encoding="utf-8") as f:
                f.write(r.text)
        registro.append({"url": url, "fecha_descarga": fecha, "estado": estado if util else f"{estado} {motivo}".strip(),
                         "titulo": titulo, "archivo_html": nombre if estado == 200 else "", "caracteres": len(texto)})
        if util:
            paginas.append({"url": url, "titulo": titulo, "fecha_descarga": fecha, "texto": texto})
        print(f"[{i}/{len(urls)}] {estado} {len(texto):>6} {url}")
        time.sleep(PAUSA_S)

    guardar(paginas, registro)
    reprocesar()


if __name__ == "__main__":
    reprocesar() if "--reprocesar" in sys.argv else main()
