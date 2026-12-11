#!/usr/bin/env bash
# Levanta el backend (FastAPI + ADK, puerto 8000) y el frontend (Next.js, puerto 3000).
set -e
cd "$(dirname "$0")"
PY=${PYTHON:-$( [ -x .venv/bin/python ] && echo .venv/bin/python || echo python3 )}
[ -d web/node_modules ] || npm --prefix web install
$PY -m uvicorn api:app --port 8000 &
BACK=$!
trap 'kill $BACK 2>/dev/null' EXIT
npm --prefix web run dev
