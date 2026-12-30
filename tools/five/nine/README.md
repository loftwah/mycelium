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

The host blocked direct Wikidata lookup. Automatic image suggestions for any subject in each cell still need an approved live source and a working search flow. Manual pictures alone cannot pass this requirement. Account features, all remaining editor options, managed installation, independent use and physical devices remain open. The earlier text poster stays available for existing boards.
