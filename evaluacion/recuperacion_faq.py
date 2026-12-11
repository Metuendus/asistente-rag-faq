"""Benchmark de recuperación sin LLM: usa como preguntas las ~1,160 preguntas frecuentes del propio sitio
y mide si la búsqueda trae la página donde aparece cada una (en 1.er lugar y entre las 6 primeras).
Es optimista: las preguntas usan las mismas palabras que el sitio. Uso: python evaluacion/recuperacion_faq.py"""
import json
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import motor  # noqa: E402

indice = motor.Indice()
preguntas = defaultdict(set)
with open(motor.DATOS / "paginas.jsonl", encoding="utf-8") as f:
    for linea in f:
        p = json.loads(linea)
        for l in p["texto"].split("\n"):
            if l.startswith("¿") and l.endswith("?") and 15 < len(l) < 130:
                preguntas[l].add(p["url"])

top1 = top6 = 0
for q, urls in preguntas.items():
    r = [f.url for _, f in indice.buscar(q)]
    top1 += bool(r) and r[0] in urls
    top6 += any(u in urls for u in r)
n = len(preguntas)
resumen = {"preguntas": n, "acierto_top1": round(top1 / n, 3), "acierto_top6": round(top6 / n, 3)}
print(json.dumps(resumen, ensure_ascii=False))
(Path(__file__).parent / "recuperacion_faq.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1))
