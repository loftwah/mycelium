# Five private Maestro clients

[Pick artwork in Share and draw a winner in Spin](boards/README.md). The board editions retain member storage and the private library. [Keep a private pick and notes](reviews/README.md).

[Spin member edition](authority/README.md) adds optional shared state and revocable read codes. Use the member build to test stale turns. Offline checkpoint copies remain independent.

Sign in to your own Oyster host, then open an app. Save your work before closing. These are private browser clients running inside a self-hosted Oyster installation. Managed Team acceptance remains open in [#41](https://github.com/loftwah/mycelium/issues/41).

| Open | Try it | Limit |
| --- | --- | --- |
| [Spin](https://oyster-media.loftwah.workers.dev/apps/maestro-spin/) | Choose Best of 3, then wheel or slots. Spin once. Save series and keep the recovery code separate. Close the tab. Choose Resume series, supply both and finish. | Both copies can advance independently. Anyone with both pieces can predict the remaining draws. Choose member storage for a shared score. |
| [Share](https://oyster-media.loftwah.workers.dev/apps/maestro-share/) | Search image lettering for “where should we eat”. Inspect the Spin map, credit and revision. Download the poster and export the shortlist. Open that file in a fresh session. | This snapshot has 3,859 catalogue records, 193 previews and 21 originals. Review older lists before reuse. [Live library](live/README.md) supports withdrawal for new owner uploads. Campaigns and public distribution remain open. |
| [Linkarooie](https://oyster-media.loftwah.workers.dev/apps/maestro-profile/) | [My collection](profiles/README.md) saves a draft. Show in Oyster, open the handle elsewhere and hide it. | The original website stays unchanged. Live Guestbook moderation remains open. |
| [LDraw](https://oyster-media.loftwah.workers.dev/apps/maestro-ldraw/) | Save editable for a local file or [save a private draft](drawings/README.md). | Save each revision explicitly. Unsaved edits are lost on reload. |
| [Paperwork](https://oyster-media.loftwah.workers.dev/apps/maestro-paperwork/) | Open [the fictional form](examples/saved.pdf), change the name, save and reopen. | Use fictional records only. Signing, printing and privacy review remain open. |

## Recover a private build

Start in a fresh checkout of private main with Node 24.21, npm, Python 3.11 or newer, Git and GitHub CLI. The asset download stays private. Keep [notices](notices/README.md) and the original bundled licences with the packages.

```sh
out="$(mktemp -d)"
export APP_COMPOSER="$out/maestro-art"
git clone --filter=blob:none --sparse https://github.com/loftwah/app-composer.git "$APP_COMPOSER"
git -C "$APP_COMPOSER" checkout --detach 63098aa11c44a7efcf827f570114a760396b003e
git -C "$APP_COMPOSER" sparse-checkout set public/campaign/spin/arcade public/campaign/spin/atlas public/campaign/spin/rotation public/spin-brand/packs
gh release download private-five-0.1 --repo loftwah/mycelium --pattern five-clients.zip --dir "$out"
for dir in spin-draw tools/five/legacy tools/five/share tools/five/standard
do
  npm ci --prefix "$dir" --ignore-scripts --include=dev --no-fund
done
python3 tools/five/verify.py "$out/five-clients.zip" "$out/build"
node tools/five/standard/build.mjs "$out/build"
node tools/five/standard/build.mjs "$out/build" --paired
```

The standard builder creates five private Git projects in `$out/build/standard`. The last command builds the two connected apps in `$out/build/standard-paired`. Each contains the prepared client and any backend source. Keep them private. Building needs registry access. The Fungi CLI skips installed modules when it copies the source. A frozen pnpm lockfile and a single Zod version reproduce the member services. Paperwork needs neither. The check compares the complete artifact digest against the maintained package and verifies every referenced file. A passing comparison establishes build compatibility. Team transfer, installation and feature acceptance remain separate checks in #41.

The verifier checks the archive before extraction. It rebuilds Spin’s session and wheel code and Share’s gallery from pinned modules and a private snapshot. It compares every asset, declaration and root digest for both SDK versions. A new modern release ID is expected. The three remaining clients and much of the shell and media are captured assets. Rebuilding these packages does not recreate all five upstream services.

Use the [member package](authority/README.md#recovery) for shared Spin. Each original client has a release directory under `$out/build/<name>/<mode>/dist`. Use spin, share, profile, ldraw or paperwork for the name. On an isolated Oyster 0.25 host with owner authentication already configured, use `tools/five/legacy/node_modules/.bin/oyster install "$out/build/spin/legacy/dist" --installation-id maestro-spin`. Check the host first. Installing over an existing name changes the active release. Keep the preceding package for rollback and reopen a saved example after each change. Modern hosts need the modern directory and their matching installer.

Spin and Share modules come from App Composer revision 63098aa11c44a7efcf827f570114a760396b003e. The adapter assumes the recorded original markup and fails the package comparison if that contract changes. The legacy bridge uses Agar 0.12. The LDraw recovery package omits the upstream collaboration settings documented in [the configuration review](notices/ldraw/CONFIG.md).

Track missing behaviour in [#36](https://github.com/loftwah/mycelium/issues/36), [#37](https://github.com/loftwah/mycelium/issues/37), [#38](https://github.com/loftwah/mycelium/issues/38), [#39](https://github.com/loftwah/mycelium/issues/39) and [#40](https://github.com/loftwah/mycelium/issues/40). Recovery work continues in [#42](https://github.com/loftwah/mycelium/issues/42).

### Keep an editable LDraw file

**Choose Save editable before leaving to keep a local file.** For automatic reopening, use [Draft → Save to Oyster](drawings/README.md) and wait for the version number. The original package lost unsaved drawings on refresh in both tested browsers.

To repeat [#38](https://github.com/loftwah/mycelium/issues/38), use a fresh browser session with an empty canvas. Open [the architecture test drawing](examples/architecture-bound.excalidraw), derived from app-composer-ldraw revision 8a55737. Four pipeline arrows have bindings at both ends. The orange chequered patch is an embedded PNG. Save editable, refresh, record whether the draft survived, then open the download and save again. Compare both files from the checkout root.

```sh
python3 tools/five/check-drawing.py first.excalidraw second.excalidraw
```

The check compares all ordered element fields and embedded files. Missing or null boundElements counts as an empty list. Viewport, document origin and editor preferences are outside this comparison. A passing file check leaves draft storage open.

### Paperwork after losing the connection

Use the paperwork-fonts output with the matching Oyster version. The adapter verifies the original JavaScript and five TTF files before embedding the fonts in the editor module. It handles PDF.js standard fonts and the editor’s own Space Grotesk requests. It adds no backend, permissions or document storage. This protects repeated opens in a running tab. Starting the app offline, untested fonts and documents requiring other resources still need separate checks.

Use only the [fictional acceptance pack](https://github.com/loftwah/app-composer-paperwork/tree/c8a652d/tests/fixtures/paperwork-fixtures). Open the mixed interactive document, disconnect the browser after the fields appear and enter the expected answers. Check the locked ID, text limits, keyboard radio controls, lists and second page. Save and open the download while still disconnected. With an unsaved edit, try the password fixture and cancel. Try the damaged file. In both cases the edit must survive. Verify the downloaded fields and widget appearances with Python and pypdf. Inspect rendered pages separately.

```sh
python3 tools/five/forms/check.py "$FIXTURE_DIRECTORY" completed.pdf
```

#### Printing from the installed editor

Paperwork first tries to print the completed PDF. If the workspace blocks the PDF frame, choose **Preview print file** to check the pages or **Save PDF for printing** to open the same PDF on your device. After an edit, press Print again to include the change. The app remembers an enforced block only until you leave the tab. [Native printing remains open](https://github.com/loftwah/mycelium/issues/39#issuecomment-8212363809).

Use the private loopback fixture for the blocked-frame test. Set PAPERWORK_HOST to the local Playwright helper that opens the signed-in installation and PAPERWORK_FIXTURES to the original fictional fixture directory. Set BASE to a private directory with the local installation receipt in local.log. The last check requires PyMuPDF and pypdf.

```sh
node tools/five/forms/print-check.cjs "$BASE" chromium
node tools/five/forms/print-check.cjs "$BASE" webkit
python3 tools/five/forms/verify-print.py "$BASE"
```

The test opens the original guide movie online, closes Help and plays it again offline. The tab keeps the packaged video in memory after a successful load and releases each temporary URL when Help closes. It also checks a refused download, a retry, a second edit and both printed PDF versions. It sends nothing to a printer.

#### Check every page of the mixed form

Run [the Playwright workflow](forms/workflow.cjs) from a disposable signed-in test context. This test disconnects the entire context after opening the fictional form. Give it a fresh, empty Paperwork installation frame and a new output path. It validates the fixture checksums before entering the fictional values. Always close the context after the trial.

```js
const testPaperwork = require('./tools/five/forms/workflow.cjs')
const completed = await testPaperwork({page, frame, fixtureDirectory, output, releaseId})
```

Use the original fixture directory from app-composer-paperwork c8a652d. Compare the completed file with the original acceptance script in an environment containing pypdf, NumPy, Pillow and PyMuPDF.

```sh
python3 "$FIXTURE_DIRECTORY/verify_output.py" --completed "$OUTPUT/mixed.pdf" \
  --expected-values "$FIXTURE_DIRECTORY/expected-fields-example.json" --report "$OUTPUT/report.json"
```

On private Oyster rel_08e159242808, each browser passed all 48 fixture checks. The editor exercised erasing, undo, redo, a highlight, a tick, a text note, resizing a fictional PNG signature, three rotated targets, zoom and scanned-page controls. The checks also covered failed replacements after reopening the download. We ran the same edits on the original local distribution. We rendered pages 1–4 separately with Poppler using pdftoppm -png -scale-to 1600 -f N -singlefile. [PNG checksums](forms/comparison.json) matched for each original and hosted pair. Compare within a browser and rendering environment. Differences between browsers on handwritten strokes are possible.

This trial used a mouse. Touch, stylus, printing, signature deletion across sessions and a full privacy review remain open in #39.

See [SP-16 and Quick Pads](instruments/README.md) for sample provenance, project recovery and browser tests.

### Paperwork downloads and page copies

Open the two-page running order from private-five-0.15. In Organise, move Doors open to the front, preview both sheets and download the copy. Reopen it and check that Soundcheck comes second. On a phone, find Print under More. If the system dialog does not open, preview the prepared PDF inside Paperwork or save it and print from a PDF reader. A successful host response still requires checking Downloads. A failed save should leave your changes available to retry.

For regression tests run forms/fixtures.py with PyMuPDF in an empty directory. Set PAPERWORK_FIXTURES to the mixed fixture directory above and PAPERWORK_HOST to the absolute path of your private session adapter. Its open(browser, base, where, width) returns a fresh signed-in Playwright page, the pinned app frame f, errors, dialogs and traffic as [method, allowed] pairs. Allow only release assets after startup. Keep authentication outside the checkout. Use local only on a disposable host because the rejection test replaces its save function for one session.

Run delivery-check.cjs then hundred-check.cjs with arguments OUTPUT local chromium, then repeat with webkit. Use remote for a private deployed test without injected failures. Run verify-delivery.py OUTPUT/local or OUTPUT/remote with pypdf and PyMuPDF to compare the original form value, print preview bytes, rendered copies, selected ranges and every checklist page. These checks cover browser downloads and offline editing after opening. Physical printers and a cold offline launch need separate tests.
