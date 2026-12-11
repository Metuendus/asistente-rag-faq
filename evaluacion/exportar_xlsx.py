"""Convierte la salida de promptfoo (resultados.json) al Excel de resultados de las preguntas de prueba.

Uso: uv run python evaluacion/exportar_xlsx.py [evaluacion/resultados.json] [evaluacion/resultados_preguntas_prueba.xlsx]
"""
import json
import sys
from collections import defaultdict
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

AQUI = Path(__file__).resolve().parent
ENTRADA = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI / "resultados.json"
SALIDA = Path(sys.argv[2]) if len(sys.argv) > 2 else AQUI / "resultados_preguntas_prueba.xlsx"
METRICAS = ["comportamiento", "recuperacion", "cifras", "fidelidad_y_utilidad"]
NOMBRES = {"comportamiento": "Tipo correcto", "recuperacion": "Página correcta (top-6)",
           "cifras": "Cifras con respaldo", "fidelidad_y_utilidad": "Juez LLM: fiel y útil"}
VERDE, ROJO, GRIS = PatternFill("solid", fgColor="E3F4EA"), PatternFill("solid", fgColor="FBE4E4"), PatternFill("solid", fgColor="F1F3F5")
CABECERA = PatternFill("solid", fgColor="1F2937")


def cargar():
    datos = json.loads(ENTRADA.read_text(encoding="utf-8"))
    filas = []
    for r in datos["results"]["results"]:
        v = r["vars"]
        try:
            salida = json.loads(r["response"]["output"])
        except (KeyError, TypeError, json.JSONDecodeError):
            salida = {}
        por_metrica = {}
        for c in (r.get("gradingResult") or {}).get("componentResults") or []:
            m = (c.get("assertion") or {}).get("metric")
            if m:
                por_metrica[m] = (c.get("pass"), c.get("reason", ""))
        filas.append({"conjunto": v.get("conjunto", ""), "pregunta": v.get("pregunta", ""),
                      "categoria": v.get("categoria", ""), "tipo_esperado": v.get("tipo_esperado", ""),
                      "tipo": salida.get("tipo", ""), "respuesta": salida.get("respuesta", r.get("error", "")),
                      "fuentes": "\n".join(f["url"] for f in salida.get("fuentes", [])),
                      "url_esperada": v.get("url_esperada", ""), "modo": salida.get("modo", ""),
                      "segundos": salida.get("segundos", ""), "metricas": por_metrica, "paso": r.get("success")})
    return datos, filas


def encabezado(ws, columnas, anchos):
    ws.append(columnas)
    for i, ancho in enumerate(anchos, 1):
        celda = ws.cell(row=ws.max_row, column=i)
        celda.font, celda.fill = Font(bold=True, color="FFFFFF"), CABECERA
        celda.alignment = Alignment(wrap_text=True, vertical="center")
        ws.column_dimensions[get_column_letter(i)].width = ancho


def main():
    datos, filas = cargar()
    errores = sum(1 for f in filas if not f["metricas"])
    if errores == len(filas):
        sys.exit("Todas las pruebas fallaron con error (¿falta exportar ANTHROPIC_API_KEY?). Revisa la salida de promptfoo.")
    wb = Workbook()

    res = wb.active
    res.title = "Resumen"
    res.append(["Resultados sobre las preguntas de prueba · prototipo no oficial"])
    res["A1"].font = Font(bold=True, size=14)
    res.append([f"Corrida de promptfoo {datos.get('evalId', '')} · {datos['results'].get('timestamp', '')}"])
    res.append(["Nota: no se recibió preguntas_prueba.xlsx; el conjunto «simuladas» son 20 preguntas frecuentes "
                "reales del sitio reescritas como las diría un cliente."])
    res.append([])
    conjuntos = sorted({f["conjunto"] for f in filas}, reverse=True)
    encabezado(res, ["Métrica", *[f"{c} (pasa / total)" for c in conjuntos], "Total", "%"], [28, 22, 22, 14, 10])
    for m in METRICAS:
        cuenta = defaultdict(lambda: [0, 0])
        for f in filas:
            if m in f["metricas"]:
                cuenta[f["conjunto"]][1] += 1
                cuenta[f["conjunto"]][0] += bool(f["metricas"][m][0])
        if not cuenta:
            res.append([NOMBRES[m], *["sin correr" for _ in conjuntos], "", ""])
            continue
        ok, tot = sum(c[0] for c in cuenta.values()), sum(c[1] for c in cuenta.values())
        res.append([NOMBRES[m], *[f"{cuenta[c][0]} / {cuenta[c][1]}" for c in conjuntos], f"{ok} / {tot}",
                    round(ok / tot * 100, 1) if tot else ""])
    ok = sum(1 for f in filas if f["paso"])
    res.append(["Todas las métricas", *["" for _ in conjuntos], f"{ok} / {len(filas)}", round(ok / len(filas) * 100, 1)])
    res.cell(row=res.max_row, column=1).font = Font(bold=True)

    ws = wb.create_sheet("Resultados")
    columnas = ["Conjunto", "Pregunta", "Categoría", "Tipo esperado", "Tipo obtenido", "Respuesta", "Fuentes citadas",
                "Página esperada", *[NOMBRES[m] for m in METRICAS], "Motivo del juez", "Modo", "Segundos", "Pasa todo"]
    encabezado(ws, columnas, [11, 40, 18, 15, 15, 60, 45, 30, 12, 14, 12, 14, 45, 18, 9, 10])
    for f in filas:
        marcas = []
        for m in METRICAS:
            p = f["metricas"].get(m)
            marcas.append("—" if p is None else ("Sí" if p[0] else "No"))
        juez = f["metricas"].get("fidelidad_y_utilidad", (None, ""))[1]
        ws.append([f["conjunto"], f["pregunta"], f["categoria"], f["tipo_esperado"], f["tipo"], f["respuesta"],
                   f["fuentes"], f["url_esperada"].replace("|", " o "), *marcas, juez, f["modo"], f["segundos"],
                   "Sí" if f["paso"] else "No"])
        fila = ws.max_row
        for col in range(1, len(columnas) + 1):
            celda = ws.cell(row=fila, column=col)
            celda.alignment = Alignment(wrap_text=True, vertical="top")
            if celda.value in ("Sí", "No", "—"):
                celda.fill = {"Sí": VERDE, "No": ROJO, "—": GRIS}[celda.value]
                celda.alignment = Alignment(horizontal="center", vertical="top")
    ws.freeze_panes = "C2"
    ws.auto_filter.ref = ws.dimensions
    wb.save(SALIDA)
    print(f"{SALIDA} · {len(filas)} preguntas · {ok} pasan todas las métricas")


if __name__ == "__main__":
    main()
