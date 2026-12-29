# Pick artwork in Share and draw a winner in Spin

Open [Share](https://oyster-media.loftwah.workers.dev/apps/maestro-share/). Choose **Archive** and filter for originals. Shortlist the dinner poster and Sunbury. Open the artwork board. Choose any two of up to four artworks with Left and Right. Picking the same artwork swaps the pair. Drag across the image, use the slider or press the arrow keys. Choose Side by side for two complete images. The comparison never reorders the file you send to Spin. Reorder the work, undo a move and check the credits.

Choose **Save for wheel** or **Save for slots**. Open [Spin](https://oyster-media.loftwah.workers.dev/apps/maestro-spin/) and choose **Open Share board**. Select the JSON file and check the numbered choices. Apply them, then spin. Check the winning title and credit. Save the result before replacing a finished draw. Finish or abandon any unfinished series first.

A board can contain one to four distinct archive records. A draw needs at least two. The public link contains the original Maestro IDs. Anyone who follows it will see what the public site can resolve then. Copying a link does not publish artwork. The private installation checks against its bundled archive. It cannot promise current availability, permission or ownership. Private uploads stay out of public boards. Use a personal Oyster shortlist to keep those references.

## What the file can change

The board carries the display mode and ordered references. The receiving app checks the archive digest and both revision fields on each record. A partial match rejects the board. The file supplies no captions, URLs, HTML or images. Spin rebuilds the choices using the same archived titles and original Maestro numbering. A digest checks consistency. It cannot authenticate who chose the records. Check the order before applying it.

Editing the labels breaks the winner association. The standard Spin receipt proves the draw against the submitted choices. Keep the board file separately for its artwork references.

## Build and test

The [rebuild](../README.md) creates boards/spin and boards/share for each pinned Oyster generation. Both versions must retain their respective backend, app ID, bridge, methods and grants. The upstream board and display functions were copied from App Composer commit 63098aa11c44a7efcf827f570114a760396b003e. Both clients derive the same index from the verified catalogue input.

Run these commands from a disposable output directory with Playwright, Chromium and WebKit installed. Set FIVE to the absolute tools/five directory and OUT to the recovered output. Set NODE_PATH to the directory containing Playwright if it is outside the project. Tests write local screenshots and sample files.

```sh
node "$FIVE/boards/test.mjs" "$OUT/input"
node "$FIVE/boards/test-spin.cjs" "$OUT/boards/spin/legacy-client/bundle"
node "$FIVE/boards/test-share.cjs" "$FIVE" "$OUT/input"
```

The Share browser fixture substitutes clipboard and save operations. For the installed test, use the actual download and file picker between the two apps. Verify the returned result with verifySpin and compare the winner index with the board order. Recheck the canonical public metadata independently through the original shortlist endpoint. Managed Team acceptance is tracked in [#41](https://github.com/loftwah/mycelium/issues/41).

## When two artworks have the same title

Open one board with composer-spin-arcade-fast-food and composer-workshop-01-manifesto. Save the finished draw. Open another with composer-spin-let-it-spin and composer-vision-cover. Both numbered labels match. The artwork IDs differ. Finish the second draw and reopen the first file. Check the result and verify that no selected artwork or stale credit appears.

A result file proves the draw against choices. It carries no authenticated poster identity. Restoring a file, series or account draw clears the previous board. Undo uses the editor’s own previous draft to restore the right association. The browser regression in test-spin.cjs checks both the collision and undo.
