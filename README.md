# Mycelium

## Inkcap saved-file limit

[Download Inkcap-review.zip](https://raw.githubusercontent.com/loftwah/mycelium/main/Inkcap-review.zip) · [Read the patch](inkcap-review/inkcap.patch) · [Run the tests](inkcap-review/README.md) · [SHA-256](Inkcap-review.zip.sha256)

Inkcap refused a 129th saved file even after earlier files had synced to Git. This proposed patch lets a member explicitly free one saved slot after checking the file still matches Git. The limit stays at 128. The tests use a local editor, SQLite and simulated Git and member sessions. The patch has not been applied to the hosted Team.

[What must ship](tools/coverage/README.md) · [Full product issues](https://github.com/loftwah/mycelium/issues/5) · [Missing app check](https://github.com/loftwah/mycelium/issues/43) · [Managed Team demonstration](https://github.com/loftwah/mycelium/issues/41)

Private working source for [the independent Maestro programme](https://github.com/loftwah/app-composer/issues/997). Open Spin Draw for a speaking order or try Cut Clock to see whether three cuts land on the beat.

[Try a handoff as a host or builder](FIELD-GUIDE.md) · [Delivery and acceptance criteria](https://github.com/loftwah/mycelium/issues/4)

## Run a show

In Spin Draw, choose Try five names. Open Stage settings, choose Use open mic settings and draw the order. Select Present. If the next act needs a few minutes, use Move to end when their turn comes. Undo restores the order. Save draw keeps the current turn and the two upcoming cues. Copy the ticket if your host declines the file.

[Install the eleven apps in a separate Oyster and build Stage Relay](tools/round3/README.md). The remix gives the next performer a 90-second changeover clock. Each app keeps its own identity. A private Oyster install stays separate from the hosted Team and Bazaar.

## Try the collection

On a Mac with Python 3, double-click Open.command. Leave its Terminal window open while testing. Press Control-C there to stop the preview. The private release archive includes all eleven builds. In a Git checkout, build each desired App first. This preview shares a browser origin across the collection. Use fictional examples. It offers no host isolation or agent access. Save your exports before leaving each App.

## Run one App

Use Node 24.21 and Git. From one App directory run `npm ci` and `npm run build`. The official builder takes an isolated source snapshot. Keep `dist/release.json` beside `dist/artifacts`. From the collection root run `python3 tools/preview.py` and visit http://127.0.0.1:19476/ for browser previews of the builds. This reads local release files only. Host actions require Oyster.

For an isolated Oyster use [Ship your App](https://docs.fungi.computer/guides/ship-your-app). Set the destination and owner credential through your existing private environment. Run the host's `oyster install ./dist --installation-id spin-draw` from spin-draw, confirm no extra permissions and open Apps. Retain the previous dist outside the project. Reinstall it under the same ID to roll back. Check the displayed result before changing another App. Use the host's official scaffold to assign a new identity for an independent fork. Do not register the entire collection as a single App.

## What to try

| Directory | First action | Owning issue |
|---|---|---|
| spin-draw | Fix a duplicate and advance through the draw | app-composer#2474 |
| launch-kit | Export Night Signal and inspect the nine PNGs | app-composer-launch-kit#85 |
| migration-map | Load two static moves and check both destinations | app-composer-migration-map#1 |
| link-check | Paste a saved head and compare duplicate titles | app-composer-linkcheck#70 |
| top-nine | Swap 1 and 9 and save the poster and list | app-composer#2477 |
| this-or-that | Change the opening question before passing the blank pack | app-composer#2478 |
| pass-the-phone | Test a tied quiz, deal five prompts or undo a final | app-composer#2479–2481 |
| dock-drop | Switch harbour, save a route and land a load | app-composer-dock-drop#3 |
| usage-explainer | Compare fictional UTC totals and reopen the report | cloudflare-cost-audit#1 |
| cut | Play six seconds and move the second shot | prints-desktop#62 and app-composer#2482 |
| sleeve | Withdraw the first link and check the remix credit | app-composer#2483 and app-composer-showcase#73 |

The three snapshot ports include source revision links in their directories. Their original maintainers own standalone releases. Launch Kit keeps both editors, icon export and help in the installed window. Keep all assets private pending redistribution review.

## Agent checks

Use an App-scoped read grant for the installed method and revoke it after testing. Discovery through Forage should only return the selected App and discovery operations. For local ZIP checks install Pillow in a private environment and run `python3 tools/launch.py launch-kit.zip --test-missing`. Run `node tools/replay.mjs check` for route validation and cargo placement. Run `node ldraw/run.mjs` with LDRAW_ROOT pointing at the built LDraw checkout to exercise the actual local MCP server and renderer. Each run makes a fresh trial directory. Paperwork remains an independent local browser workflow. Never put documents, keys, browser profiles or owner evidence in this repository.

## Release status

No Bazaar listing, automatic deployment, paid plan or public distribution. Confirm source rights, the exact hosted revision and public address with the owner before publishing. Keep initial commit access separate from Agent command access. The Team agent reported read and write access to the selected Spin Draw repository. Both clone and push returned HTTP 403 with the Team Git remote. A local Oyster trial ran Spin Draw and Stage Relay side by side. See app-composer#2474 for the current distinction.

## Check a change

Run `npm ci --ignore-scripts --include=dev` and `bash tools/check.sh` from a clean collection root. Only the HTML parser and its dependencies are needed for these source tests. Each App has its own separate build lock. The [creator checks](tools/CREATOR-CHECKS.md) cover browser exports and imports. Run `python3 tools/concurrent_weekend.py` for an isolated catalogue exercise with concurrent readers and competing edits. All catalogue entries and cost units are fictional.

Use this repository for the portable editions. Keep the standalone applications in their existing repositories. A new build keeps its App ID for an upgrade. Before installing, export any open project and keep the previous release. After installing, reopen the export and compare the result. If it fails, reinstall the retained release and keep the failed file for diagnosis. Remove only the intended installation through the host after exporting your work. Revoke its test grants separately.

[Rehearse a weekend submission and distinguish two makers called Finch](tools/weekend-review/README.md).
