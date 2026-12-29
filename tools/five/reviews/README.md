# Save a decision in Share

Open [Maestro Share](https://oyster-media.loftwah.workers.dev/apps/maestro-share/), choose Board and expand Saved shortlists. Choose Import lists and select [this two-list example](../examples/maestro-shortlists.json). Check the notes in the preview before you choose Add to Oyster.

Open Friday night. Torquay is the third pick. Choose View my pick to inspect it. Change the order, undo and check the selection. Saving a different version adds a separate list. Refresh saved lists to see another window’s changes. Remove requires confirmation.

**Keep your notes private.** Download this list and Download all include the names, picks and notes. The public board URL and Spin file contain artwork references only. The live library and private submissions stay separate. Archive availability can differ from the current public website.

## Interoperability and limits

The original App Composer src/lib/shortlist-library.ts from 63098aa11c44a7efcf827f570114a760396b003e supplies the validation and merge rules in boards/upstream. The version 1 JSON format holds 24 lists, with up to four artwork IDs each, 60 characters for the name and 500 for notes. Imports are limited to 256 KiB. An invalid, missing or hidden pick stops the whole import. This installation requires every ID to exist in the packaged archive. A private member account holds saved decisions. The original site uses browser storage. Move lists between them by downloading and importing the file.

The parent verification command rebuilds both packages and runs test.mjs against the assembled backend. For browser acceptance use two fresh windows in the same empty test account. Open the board on both, save a list on one, then try to import a different list on the other. Check that the stale window offers refresh. Confirm the first list survives. Download all, parse in Maestro, cancel removal and confirm it on a second attempt. Do not clear a real member collection for testing.

[Issue 37](https://github.com/loftwah/mycelium/issues/37) retains the live catalogue, permissions, managed Team and device checks.

## Recover a list with missing artwork

Import lists checks the whole file before adding anything to the account. When an archive ID is unavailable, Share identifies it and offers **Open 2 available** for a list with two remaining artworks. This replaces the board in the editor. It preserves the order, name and notes. A missing choice becomes Undecided. Check your notes before saving, since they may mention the missing artwork. Download this list creates a copy. Download all preserves the original saved lists, including unavailable IDs.

A list with no available picks stays readable in review. A malformed file is refused. Live submissions remain separate from archive boards. Availability here refers to matching the installed archive. It does not establish current publication rights.

Run `node reviews/repair.cjs RUN local` from tools/five with Playwright, SHARE_HOST and APP_COMPOSER as for the archive checks. Use an empty test shelf. RUN/share/local.log supplies the active release ID. The local test also simulates a shelf from an older edition. The remote test uses the import dialog and the normal installed app only.
