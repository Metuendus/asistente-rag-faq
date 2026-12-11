#!/usr/bin/env bash
# Levanta el backend (FastAPI + ADK, puerto 8000) y el frontend (Next.js, puerto 3000).
set -e
cd "$(dirname "$0")"
if command -v uv >/dev/null 2>&1; then
  UVICORN=(uv run uvicorn)
else
  UVICORN=("${PYTHON:-python3}" -m uvicorn)
fi
[ -d web/node_modules ] || npm --prefix web install
"${UVICORN[@]}" api:app --port 8000 &
BACK=$!
trap 'kill $BACK 2>/dev/null' EXIT
npm --prefix web run dev
