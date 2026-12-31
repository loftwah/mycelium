#!/bin/bash
set -eu
: "${PLAYWRIGHT_MODULE:?Set PLAYWRIGHT_MODULE to an absolute Playwright package directory}"
node_modules/.bin/vite build --config slot.config.mjs
python3 -m http.server 19791 --bind 127.0.0.1 --directory slot-dist >slot-server.log 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for attempt in {1..50}; do
  kill -0 "$server" || exit 1
  if curl -fsS http://127.0.0.1:19791/slot.html 2>/dev/null | grep -q 'Saved slot trial'; then break; fi
  sleep 0.2
done
kill -0 "$server"
node_modules/.bin/tsx browser.ts
