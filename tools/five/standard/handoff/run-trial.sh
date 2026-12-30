#!/bin/bash
set -euo pipefail
umask 077
base=$(cd "$(dirname "$0")" && pwd)
test -f host/local.json && test -f host/.oyster/runtime/wrangler.jsonc || {
  echo "Run from the disposable recovery directory after testing the stock desktop." >&2
  exit 1
}
dir=$(mktemp -d "$PWD/handoff-XXXXXXXX")
node "$base/prepare.mjs" "$dir/host"
printf 'Patch %s\nLog %s\n' "$dir/host/oyster.patch" "$dir/worker.log"
node - <<'JS' | env -i HOME="$PWD/home" PATH="$PATH" TMPDIR="$PWD/temp" WRANGLER_SEND_METRICS=false node "$dir/host/dist/standalone/try-worker.js" >"$dir/worker.log" 2>&1
const fs = require('node:fs'), crypto = require('node:crypto')
const settings = JSON.parse(fs.readFileSync('host/local.json'))
process.stdout.write(JSON.stringify({
  ...settings,
  launchId: crypto.randomUUID(),
  directory: process.cwd() + '/host',
  port: 19633
}))
JS
