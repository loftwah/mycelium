#!/bin/bash
set -eu
cd "$(dirname "$0")"
url=http://127.0.0.1:19476/
ready() { curl -fsS --max-time 2 "$url" 2>/dev/null | grep -q 'Mycelium · Private trials'; }
if ready; then open "$url"; exit 0; fi
python3 tools/preview.py &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for attempt in {1..50}; do
  kill -0 "$pid" || exit 1
  if ready; then open "$url"; wait "$pid"; exit 0; fi
  sleep 0.2
done
echo "Could not start the preview. Check port 19476."
exit 1
