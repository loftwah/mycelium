#!/bin/bash
# Disposable loopback test host. Run in a fresh private directory.
set -euo pipefail
umask 077
base="$(cd "$(dirname "$0")" && pwd)"
oyster="$base/node_modules/@fungi.computer/oyster"
test -f "$oyster/dist/standalone/try-worker.js"
mkdir host
runtime=host/.oyster/runtime
mkdir -p "$runtime" home temp
cp "$oyster/examples/standalone/"{wrangler.jsonc,worker.ts,package.json} "$runtime/"
ln -s "$base/node_modules" "$runtime/node_modules"
node - <<'JS' | env -i HOME="$PWD/home" PATH="$PATH" TMPDIR="$PWD/temp" WRANGLER_SEND_METRICS=false node "$oyster/dist/standalone/try-worker.js" >worker.log 2>&1
const fs = require("node:fs"), crypto = require("node:crypto");
const settings = {
  key: crypto.randomBytes(32).toString("hex"),
  credentialKeyring: {activeKeyId:"local",keys:{local:crypto.randomBytes(32).toString("base64")}}
};
fs.writeFileSync("host/local.json",JSON.stringify(settings),{flag:"wx",mode:0o600});
process.stdout.write(JSON.stringify({...settings,launchId:crypto.randomUUID(),directory:process.cwd()+"/host",port:19633}));
JS
