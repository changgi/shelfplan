#!/usr/bin/env bash
# 로컬 정적 서버를 띄우고 ui-craft strict 감사를 같은 호출에서 돌린다.
# 사용법: bash scripts/ui_craft_local.sh [포트] [URL경로]
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${1:-8192}"
PATHQ="${2:-/index.html}"
mkdir -p "$ROOT/reports"
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$ROOT" >"$ROOT/reports/server-ui.log" 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null || true' EXIT
for _ in $(seq 1 40); do
  if curl -sS -o /dev/null "http://127.0.0.1:$PORT/index.html"; then break; fi
  sleep 0.25
done
python3 /workspace/ui-craft-harness/tests/verify_ui_craft.py --url "http://127.0.0.1:${PORT}${PATHQ}" --strict --gate
