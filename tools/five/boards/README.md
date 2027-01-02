# Pick artwork in Share and draw a winner in Spin

Open [Share](https://oyster-media.loftwah.workers.dev/apps/maestro-share/). Choose **Archive** and filter for originals. Shortlist the dinner poster and Sunbury. Open the artwork board. Choose any two of up to four artworks with Left and Right. Picking the same artwork swaps the pair. Drag across the image, use the slider or press the arrow keys. Choose Side by side for two complete images. The comparison never reorders the file you send to Spin. Reorder the work, undo a move and check the credits.

Choose **Save for wheel** or **Save for slots**. Open [Spin](https://oyster-media.loftwah.workers.dev/apps/maestro-spin/) and choose **Open Share board**. Select the JSON file and check the numbered choices. Apply them, then spin. Check the winning title and credit. Save the result before replacing a finished draw. Finish or abandon any unfinished series first.

A board can contain one to four distinct archive records. A draw needs at least two. The public link contains the original Maestro IDs. Anyone who follows it will see what the public site can resolve then. Copying a link does not publish artwork. The private installation checks against its bundled archive. It cannot promise current availability, permission or ownership. Private uploads stay out of public boards. Use a personal Oyster shortlist to keep those references.

## Pictures in a draw

Use a matching pair of builds with the gallery restored. The two Save buttons include the pictures automatically. A board can carry up to four thumbnails within 4 MiB. If the source has no restored thumbnails the export still uses the older references. In that case Spin shows titles and links for missing pictures.

A local .spin series save includes the verified pictures inside the encrypted file. Keep the code separately and reopen the file in this version of Spin. Member bookmarks still contain references only. Reopening those on a different device requires a separate source of pictures.

To check the transfer on isolated installations, run return-host.cjs with the Spin and Share proof folders followed by mixed 2, mixed 3, mixed 4 or largest. The last case selects the four largest files. Set BOARD_IMAGE_CACHE to the verified thumbnail cache when running test-spin.cjs to include the cross-browser series test.

## What the file can change

The board carries the display mode and ordered references. The receiving app checks the archive digest and both revision fields on each record. A partial match rejects the board. The file supplies no captions, URLs or HTML. Version 1 contains references only. Version 2 also carries the selected public thumbnails that Spin lacks. Spin checks each image against the byte length and SHA-256 pinned to its ID before offering the board. Spin rebuilds the choices using the same archived titles and original Maestro numbering. A digest checks consistency. It cannot authenticate who chose the records. Check the order before applying it.

Editing the labels breaks the winner association. The standard Spin receipt proves the draw against the submitted choices. Keep the board file separately for its artwork references.

## Build and test

The [rebuild](../README.md) creates boards/spin and boards/share for each pinned Oyster generation. Both versions must retain their respective backend, app ID, bridge, methods and grants. The upstream board and display functions were copied from App Composer commit 63098aa11c44a7efcf827f570114a760396b003e. Both clients derive the same index from the verified catalogue input.

Spin packs 126 small board thumbnails and all choice icons into `spin-packed-assets.js` and loads its modules through external `start.js` after first paint. This keeps the boot manifest under Hub's lease limit and avoids the inline-script and query-string boot blockers. Keep the raw artwork files for the remaining thumbnails; the packed map is a lookup fallback in `wheel.js` and the app module.

Run these commands from a disposable output directory with Playwright, Chromium and WebKit installed. Set FIVE to the absolute tools/five directory and OUT to the recovered output. Set NODE_PATH to the directory containing Playwright if it is outside the project. Tests write local screenshots and sample files.

```sh
node "$FIVE/boards/test.mjs" "$OUT/input"
node "$FIVE/boards/test-spin.cjs" "$OUT/boards/spin/legacy-client/bundle"
node "$FIVE/boards/test-share.cjs" "$FIVE" "$OUT/input"
```

The Share browser fixture substitutes clipboard and save operations. For the installed test, use the actual download and file picker between the two apps. Verify the returned result with verifySpin and compare the winner index with the board order. Recheck the canonical public metadata independently through the original shortlist endpoint. Managed Team acceptance is tracked in [#41](https://github.com/loftwah/mycelium/issues/41).

## When two artworks have the same title

Open one board with composer-spin-arcade-fast-food and composer-workshop-01-manifesto. Save the finished draw. Open another with composer-spin-let-it-spin and composer-vision-cover. Both numbered labels match. The artwork IDs differ. Finish the second draw and reopen the first file. Check the result and verify that no selected artwork or stale credit appears.

A result file proves the draw against choices. It carries no authenticated poster identity. Opening a finished receipt, an older checkpoint or an account draw clears the previous board. Undo uses the editor’s own previous draft to restore the right association. The browser regression in test-spin.cjs checks both the collision and undo.

## Carry a board through a local series

Choose Open Share board and select a file. In Rounds choose Best of 3, then choose Use on wheel or Use in Slots. After the first round choose Save series. Store the .spin file and its code separately. Open Spin 0.17 or later in a fresh browser, choose Resume series, select the file and enter its code. Check the round count and commitment before continuing. Once the draw finishes, open Artwork details and compare the ID and revision against the original board.

A new artwork checkpoint includes the ordered board references inside the private series data. The receiving app checks the catalogue, each revision, display mode, question and ordered labels before it shows credits from its own archive. The references describe what the file supplied. They cannot establish who selected an artwork. The draw receipt still covers the choices alone. Keep the Share board if you need to revisit the artwork after exporting only the finished result.

Spin can still read earlier checkpoints. Those files have no board references. Earlier versions cannot read the new artwork checkpoints. Editing labels or loading an unavailable archive suppresses attribution. This change does not add board references to Oyster member records.

The browser tests include both modes, a phone-width preview, two boards with identical labels, an edited choice and a simulated missing archive. For older-file acceptance run series.cjs with legacy enabled, an earlier source client and a fresh current destination. Keep the code and file out of logs.

## Keep a draw on the same Oyster account

Choose **Save my next draw** before starting. After the first turn choose **Keep draw**. Anyone using that Oyster account can see the question and open the draw from **Kept draws** on another screen. Check the score before taking the next turn. The list also shows the winner once the series finishes. **Forget** removes the shortcut. The draw ID keeps working until the original 30-day expiry. Keep a downloaded receipt if you need it later.

For a Share board, choose **Keep draw + Share references** to save the ordered archive IDs, revision and record digests with the shortcut. Anyone using the same Oyster account can reopen it through **Kept draws**. The app looks up credits in its installed archive. If the archive has changed, you can still play the series without a credit. An ID on its own restores the draw only. The downloaded result and temporary receipt do not include the references.

**Keep draw** alone creates a shortcut without adding references. It leaves any already attached references in place. Choose **Forget** to remove the shortcut and references. This leaves the original draw accessible by ID until expiry. Keep a separate copy of the board for use elsewhere.

The references describe a member’s selection. They are separate from the verified draw and cannot certify which images somebody intended. The two hidden member methods reject agents and workflows. The test uses a fictional draw in an empty test account, saves the first turn and closes Chromium before reopening in WebKit. Supply SPIN_HOST, ARTWORK_BOARD and an output directory with spin/local.log containing the installed release ID. Run the test separately for wheel and slots.

    node keeps/board-check.cjs RUN local wheel
    node keeps/board-check.cjs RUN local slots

Run from tools/five with Playwright installed. Set ARTWORK_BOARD to the corresponding file from the same archive for each invocation. The test checks that the shelf starts empty. It leaves the expiring fictional draw and removes only its own shortcut.
