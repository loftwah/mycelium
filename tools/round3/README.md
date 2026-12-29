# Try the collection on a separate Oyster

Use a fresh local trial to check an upgrade or experiment with Stage Relay. These tools only target http://127.0.0.1:19876. Keep the trial and its evidence outside the repository. The trial contains a local owner key. Its backups can restore old grants.

Use Python 3.9+, Git, tar, Node 24.21 and a local Oyster 0.102.1 CLI. This is the tested combination. Build the Apps first. The official builder uses an isolated dependency install, so reserve room for temporary files. From the collection root, choose a **new directory** for the trial. Leave this first Terminal open.

```sh
export RUN="$HOME/mycelium-trial"
mkdir -m 700 "$RUN" && oyster try "$RUN/host" --port 19876 --no-open
```

In another Terminal at the collection root, set RUN to the same directory. Check the terminal shows port 19876 for the new trial. Run one installation first. Without `--apps`, trial.py exercises all eleven. The installer checks identity, release metadata and read-only declarations before accepting installations. Each test grants one App read access, checks discovery, sends fictional data, tries bad input, retries the operation, revokes the grant and expects HTTP 401. If you interrupt a test, check the local Oyster keys for a remaining trial- grant and revoke it before reuse.

```sh
export RUN="$HOME/mycelium-trial"
python3 tools/round3/trial.py "$RUN/host" --install "$(command -v oyster)" \
  --apps spin-draw > "$RUN/before.jsonl"
```

Read the resulting file for the active release, method name, input and returned ticket. To check the current installation without reinstalling, omit `--install`. Discovery and the temporary key still run. These are structured MCP checks. No model, Team, Bazaar account or public listing is involved.

## Hand the order to a host

In Apps, open Spin Draw. Choose Paste a saved draw. Paste the text of `mcp.output.ticket` without the outer JSON quoting and choose Resume draw. Advance one turn and save a copy.

To repeat that handoff in Chromium, make Playwright and its Chromium binary available to Node. Use NODE_PATH if installed separately and CHROMIUM_BIN if the executable is outside Playwright’s default location. Supply a new output prefix each time. Run only with the fictional test data. Screenshots and tickets include names. With Spin Draw 0.4.2 or Stage Relay 0.1.2, add `--check-download` after the prefix to compare the host download with the ticket and reopen the downloaded file. In an embedded window where the browser blocks tab storage, keep a file or copy the ticket before you leave.

```sh
TOOLS="$PWD/tools/round3"
(cd "$RUN" && node "$TOOLS/handoff.cjs" host before.jsonl 'Spin Draw' initial)
```

## Make a separate version for a live show

From a full checkout, use the create-fungi-app 0.0.437 executable installed by Spin Draw’s npm ci. The generator takes Spin Draw 0.3.1 from the recorded Git revision and keeps the licence. It creates an independent Git repository and a new App identity from the official scaffold. The second commit adds two upcoming acts and a 90-second changeover clock. It leaves your original App untouched.

```sh
python3 tools/round3/remix.py "$RUN" spin-draw/node_modules/.bin/create-fungi-app
(cd "$RUN/stage-relay" && npm ci && node check.mjs && npm run build)
python3 tools/round3/trial.py "$RUN/host" --install "$(command -v oyster)" \
  --source "$RUN" --apps stage-relay > "$RUN/fork.jsonl"
(cd "$RUN" && node "$TOOLS/handoff.cjs" host initial-ticket.json 'Stage Relay' relay)
```

Open Stage Relay in Apps. Select a lineup and choose Start clock. Time’s up leaves the act on stage. Next resets the clock. To allow two minutes instead, change the seconds constant to 120 in src/Changeover.tsx, commit the edit, rebuild and repeat the install command. The clock test in handoff.cjs expects the original 90 seconds. Newer Spin Draw display preferences do not transfer to this fork. Keep your original ticket if those settings matter.

## Upgrade and recover

Save the active release directory before you build its replacement. Use a fresh backup folder. Keep the saved ticket separate.

```sh
mkdir -p "$RUN/prior/spin-draw"
cp -R spin-draw/dist "$RUN/prior/spin-draw/"
```

Build your change in spin-draw and repeat the first install under the same ID. Use a new receipt filename. Compare the previous and active release fields. Pass initial-ticket.json to handoff.cjs to verify the saved order opens in the updated App. Repeat the command below to restore the earlier release. Repeat the first installation command to return to the new one.

```sh
python3 tools/round3/trial.py "$RUN/host" --install "$(command -v oyster)" \
  --source "$RUN/prior" --apps spin-draw > "$RUN/rollback.jsonl"
```

The rollback restores App code. It cannot recover an unsaved list or reverse data migrations. Stop the trial with Control-C in its original Terminal. Preserve the folder and use the same try command to reopen it.

[Compare the three ports with the original projects](PORTS.md).

## Test the two Launch Kit exports

With the local preview running on port 19476, point PLAYWRIGHT_MODULE at your Playwright installation and run `node tools/round3/kit.mjs`. Set PREVIEW_PORT for a different loopback port. Chromium uses the keyboard and WebKit uses touch. The test edits the title and crop, goes offline, verifies the eight icon hashes, reopens the archive and switches back during rendering. The full ZIP must match the first export byte for byte within each engine. Inspect the screenshots and archives in the printed directories.

## Exchange a private profile project

Serve the original Launch Kit build at 7a7b619 from its dist directory with `python3 -m http.server 19649 --bind 127.0.0.1`. With the local preview running as above, run `node tools/round3/profile.cjs chromium` and repeat with `webkit`. Set ORIGINAL_PORT to use a different local port. Both editors use fictional artwork. Keep the printed directories private because the project archives include the originals.

The check opens six samples offline, changes tasks, checks that consent clears, saves a comparison and takes a project into the original editor. The original must export the same recipe. The port must open the returned edit and keep it after refusing a broken ZIP.

## Replay a Dock Drop run

Serve the original Dock Drop dist at 5ec6fd4 on loopback port 19659. Start tools/preview.py after building the port. Use the same PLAYWRIGHT_MODULE as above. Run `node tools/round3/dock.cjs chromium normal` and `node tools/round3/dock.cjs webkit reduced`. ORIGINAL_PORT and PREVIEW_PORT override the defaults.

The preview blocks local storage. Exchange a route in both directions, pause mid-swing and play three rounds offline with a controlled clock. The original and the port must agree on each landing and result. Save a replay, open it in a fresh context, reject a forged score and start again at zero. Review the captures in each output folder. Repeat on a phone to judge timing and sound.

## Prepare Spin Draw for the Team editor

Use Node 24.21 and npm 11.19 with the dependency cache from a clean Spin Draw build. From the collection root run these commands with a fresh destination outside the checkout.

```sh
node tools/round3/team-source.mjs "$HOME/spin-team-source" > "$HOME/spin-team-inventory.json"
cd "$HOME/spin-team-source"
npm ci --include=dev --ignore-scripts --no-fund
node check.mjs
```

The inventory lists the 19 transfer files in order with byte counts and SHA-256 hashes. The editor rejected the full lockfile. The smaller recipe keeps the runtime, Vite and React plugin and relies on the separate Fungi builder. It checks each retained version and integrity against the original lock. Keep the full development environment for type checks and browser tests. Compare the two builds with the payload function in tools/rebuild/verify.py before transfer.

Use only the inventory files. Leave the project README in place. In Inkcap check the Team, project and branch before each save. Keep package.json until last. A saved editor tab can still report a Git sync failure. Retry that tab, then check the actual paths in Bonsai and record the final commit before building in App releases. Keep distribution off.

### Use the same recipe for the other Apps

Pass a checkout directory name as the last argument, for example `node tools/round3/team-source.mjs "$HOME/cut-source" cut > "$HOME/cut-inventory.json"`. Start in a clean Git checkout. The script enumerates tracked App files, excludes Oyster deployment configuration and leaves out the repository README. Review the inventory before transfer. No upload or permissions change happens.

Launch Kit and Dock Drop need binary transfer for artwork and fonts. Keep every asset byte intact. A pasted text transfer cannot carry those two projects. Link Check retains htmlparser2. The remaining projects use the same dependency selection as Spin Draw. The npm cache must already contain the packages for the chosen App.

After building both copies in clean directories, compare them from the checkout root. Replace the two paths when testing another App.

```sh
PYTHONPATH=tools/rebuild python3 - <<'PY'
from pathlib import Path
from verify import payload
if payload(Path("cut/dist")) != payload(Path.home() / "cut-source/dist"):
    raise SystemExit("Cut Clock payload mismatch")
PY
```

A matching payload proves local build parity. Check Team Git, Hub release, installation, use and recovery separately.

### Check a saved example against current code

After installing the root dependencies, run `node tools/round3/managed/check.mjs`. It runs offline and also runs in the application checks. The [field guide](../../FIELD-GUIDE.md#eight-things-to-try) covers the eight installed workflows. The examples come from private Team tests with fictional data. Cut Clock retains just the timing and direction of each shot. Spin Draw uses two separate tickets, one from the browser and one from the agent.

This checks file compatibility and the calculations behind the results. It does not install anything or test the current live UI. Keep old examples when a format changes. Add the new case alongside them and verify both generations.

The managed editor stopped accepting new paths after 128 saved records. A tab can look saved while Git is still processing the change. Compare every expected path against the remote revision before requesting a build. [Issue #29](https://github.com/loftwah/mycelium/issues/29) records the affected transfers and the recovery checks.

## Open all twelve previews

Extract Mycelium-3.6.zip and Stage-Relay.zip from private 3.6.1 into the same empty directory. The stage-relay folder should sit beside spin-draw. From that directory run `python3 tools/preview.py` and open http://127.0.0.1:19476/. Choose Stage Relay or enable keyboard shortcuts and press equals. Without the remix the same page shows eleven apps.

For a browser check, use a separate folder with Playwright, Chromium and WebKit installed. Set PLAYWRIGHT_MODULE to the absolute path of that folder’s node_modules/playwright. With both archives extracted and the preview running, run `node tools/round3/resume.cjs` from the extracted directory. This checks the twelve key assignments and the equals shortcut, the downloaded Spin Draw ticket and the bracket handoff at three widths in each engine. Use fictional names. The previews share browser storage.
