# Maestro Top Nine · private engineering build

[Issue 48](https://github.com/loftwah/mycelium/issues/48) remains open. Do not release or present this candidate. The ranking app at the repository root is still the old text poster. Its tests do not establish product parity.

Run `python3 tools/five/nine/build.py /path/to/app-composer /new/output` with Node 24, the dependencies in tools/five/legacy and spin-draw, and the App Composer checkout at `63098aa11c44a7efcf827f570114a760396b003e` with its dependencies. The command builds both SDK packages without installing either. The shell uses the public Maestro Top Nine HTML and styles captured on 30 December 2026. The build reads the original Astro component, editor, renderer, catalogue adapters and local media directly. Keep the [original attribution and image rules](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/docs/top-nine-catalogues.md) with this work.

## Picture backups and recipient links

Run from the isolated Oyster test directory with the legacy package installed on loopback port 19629 and its local owner file under `private/host`. Set APP_COMPOSER to the source checkout and NODE_PATH to the directory containing Playwright. Set NINE to the absolute path of this directory.

```sh
node "$NINE/backup.cjs" results legacy/receipt.json
python3 "$NINE/archives.py" results
```

The test swaps the first and last of nine pictures, keeps different crops, ranks the pictures and compares the downloads with Maestro in each browser. Each editor must reopen the other editor’s private backup. A corrupt file or an edit made during replacement must leave the current board intact. The archive check reads the files independently and verifies the order, captions, dimensions and image hashes.

A result link lets the recipient edit the nine titles. It carries no uploaded photos. The caption invites people to make a new board. Both links need a public Maestro address because the embedded frame belongs to the person making the board. The browser test intercepts clipboard writes and opens the result in a fresh session. Native sharing still needs device checks.

## Open requirements

The two loopback hosts blocked direct Apple and Wikidata requests. Automatic image suggestions for any subject in each cell still need an approved live source and a working search flow. Manual pictures alone cannot pass this requirement. Account features, all remaining editor options, managed installation, independent use and physical devices remain open. The earlier text poster stays available for existing boards.

## Picture search checks

The finder suggests the two reviewed works from Maestro as you type in Albums or Games (all platforms). The exact source ID selects the image. A similar title alone never grants artwork. The editor checks byte length and SHA-256 before applying the original fit and credit. Pasting the matching source on an empty tile also works offline.

Live suggestions require a separate choice for the session. Only the finder sends typed search terms after a pause. Changing the target, closing the finder or submitting explicitly cancels the timer. The original provider functions, filters and manual fallbacks still apply. Host restrictions still apply too.

From the private isolated test directory, run `node /path/to/tools/five/nine/finder.cjs v12/legacy/receipt.json` against the installed build. Chromium and WebKit check both covers, all nine positions, attribution, query privacy and cancellation. The last test simulates delayed responses and cannot verify provider access. Set `NINE_KEYBOARD=1` for a separate keyboard run of backup.cjs. Keep pointer checks separate.

## Touch and mouse checks

Run these from the same isolated directory. Use a new output folder for each comparison.

```sh
node "$NINE/pointer-control.cjs"
node "$NINE/touch.cjs" v12/legacy/receipt.json
NINE_TOUCH=1 node "$NINE/backup.cjs" touch-results v12/legacy/receipt.json
python3 "$NINE/archives.py" touch-results
```

The first command checks a plain button without Oyster. If it fails, record which input missed and keep the affected check open. Run the remaining checks separately. A touch pass cannot clear a mouse failure.

The finder test taps Search, the category and a result or link submission on a 390 px viewport. It checks nine positions using two known works. The backup test taps action buttons and the ranking control. It still uses file injection, form field helpers, keyboard crop adjustments and simulated clipboard access. Neither test uses a physical phone or verifies live search.


## Check a clean standard installation

Use a fresh private directory. Set NINE to the absolute tools/five/nine directory, BUILD to the build.py output, APP_COMPOSER to the original checkout and NODE_PATH to the directory containing Playwright. Start the disposable host with `bash "$NINE/../standard/start-recovery.sh"`. Wait for the log to report port 19633 ready. In the same directory in another terminal, run the following commands with the same variables.

```sh
export NINE_STANDARD=1
node "$NINE/install-trial.mjs" "$BUILD/modern"
receipt="$BUILD/modern/receipt.json"
node "$NINE/palette.cjs" "$receipt"
node "$NINE/catalogue-check.cjs" "$receipt"
node "$NINE/finder.cjs" "$receipt"
```

The installer requires an empty trial. The colour check switches themes and compares all eight values with Maestro. The catalogue diagnostic expects a browser policy refusal in every position. The test harness separately denies external traffic. If the policy changes, investigate the live provider path separately. A passing diagnostic means search remains blocked. Use the same checks with the legacy receipt and NINE_STANDARD unset on port 19629.

For the desktop mouse comparison, set TEST_MOUSE=1 and run pointer-control.cjs, touch.cjs and backup.cjs with the applicable receipt and NINE_TOUCH and NINE_KEYBOARD unset. Use archives.py on the new backup directory. To compare another installed WebKit build, explicitly set TEST_WEBKIT_PATH to its absolute executable path before running the sequence. The Linkarooie profile test accepts the same mouse and browser settings. Keep the default results alongside the comparison. Report the browser build and actual viewport for each run.
