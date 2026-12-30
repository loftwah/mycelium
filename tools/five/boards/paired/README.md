# Open a Share board in Spin

This build is for a Fungi desktop with both private Apps installed. Share sends two to four ordered public IDs and a mode. Spin resolves the choices from its own archive and presents the board for review. A request cannot start a draw or replace an open series. The Save buttons remain available for file transfer.

## Permissions and data

Spin can return the ordered comparison or the winning artwork to the installed Share. If the order in Share changed while the draw was running, review the incoming order and choose Replace board to apply it. Undo restores the previous order. The original public links remain available.

Both Apps declare `apps.open`. The isolated desktop supplies this when opening through the launcher. A standalone App page can lack an opening service. In that case the direct buttons stay hidden on both sides.

Spin declares `apps.call` for one operation, `boardPreview` on Maestro Share. That operation reads a complete published thumbnail in verified parts. It has no write path. It rejects original files, missing or partial previews, workflows and agents. The thumbnail catalogue is a frozen snapshot. It does not check the public service for withdrawals.

The desktop owner can inspect **Permissions for Spin** and check that the operation targets **Maestro Share**. After changing a switch, use **Save permissions** and check the persisted state. Without the permission a mixed board cannot open directly. The older file route still works with an exported board carrying the pictures. Member bookmarks store references and request pictures again when reopened. They can still reopen the draw without pictures if access is lost.

## Recovery and checks

The private recovery workflow builds this pair in `paired` and checks its standard projects in `standard-paired`. The existing five independent projects remain reproducible. To build only the pair from an already verified input, run these commands from tools/five. Use a fresh output directory.

```sh
node boards/build.mjs "$INPUT" "$OUTPUT/paired" paired
node catalogue/test.mjs "$OUTPUT/paired/share/backend" paired
node standard/build.mjs "$OUTPUT" --paired
```

For an isolated dashboard with a restored gallery, set SHELL_HOST to the local signed-in test helper exporting open(browser). It returns a Playwright page at the desktop with the launcher visible. The test checks the loopback origin. Do not supply production credentials.

```sh
node boards/paired/host.cjs chromium wheel 4
node boards/paired/host.cjs webkit slots 3
node boards/paired/host.cjs chromium slots 2 protect
node boards/paired/host.cjs webkit wheel 2
```

After revoking the isolated permission, run `node boards/paired/host.cjs chromium wheel 3 denied`. To check member recovery use the existing keeps/board-check.cjs procedure with CHECK_BOARD_PICTURES=1 and a reference-only mixed board. No build command installs an App or grants access.
