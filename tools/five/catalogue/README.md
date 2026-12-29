# Share archive recovery

The sheets build includes 27 primary originals in the package. An owner can restore 166 more and 113 alternate formats from the matching App Composer campaign files. No member uploads, review lists or credentials belong in the recovery archive. The 3,666 catalogue records without images are separate work. For release 0.27 extract both Share-originals.zip from 0.26 and Share-formats.zip from 0.27 into the same clean directory. Point APP_COMPOSER at that directory.

Use Node 24, Playwright with Chromium and the installed sheets release. Set APP_COMPOSER to the source root with public/campaign, CATALOGUE to input/list.json from five-clients.zip, OYSTER_OWNER_FILE to the existing local owner file and OYSTER_URL to the intended private installation's origin. Keep traces and debug logging off. Run from tools/five with RID set to the installed release ID and TARGET set to local or remote.

    export SHARE_HOST="$PWD/catalogue/host.cjs"
    node catalogue/restore.cjs "$TARGET" "$RID" probe
    node catalogue/restore.cjs "$TARGET" "$RID" restore
    node catalogue/restore.cjs "$TARGET" "$RID" verify

Run catalogue/formats.cjs with the same arguments as catalogue/check.cjs to verify rapid switching, downloads and recovery from a failed read.

Probe installs the first missing file. Restore resumes missing and incomplete files. Verify reads every chunk through the signed-in app and compares it with the pinned source. Repair (lowercase repair in the command) replays all published chunks if stored bytes are damaged. The count only indicates that all parts exist. The server checks each read and the gallery verifies the complete file before saving.

For a clean install, run campaigns/gallery.cjs after restoring the originals. For catalogue/check.cjs pass a proof directory containing share/local.log with the active release ID in the active field, followed by the target. The local test injects an invalid response in its own browser page. A fresh installation does not include restored records until the owner runs the restore.

## Interrupted reads

Run catalogue/interruption.cjs with the same proof directory and target as catalogue/check.cjs. It intercepts archivePart requests inside the test browser, never at the shared server. Each part gets up to two retries when the host explicitly reports a retryable HOST_FAILURE. Three parts may be in flight. A persistent interruption exposes Retry image without changing the selected file. Missing or denied parts and integrity failures do not trigger automatic retries. Saving rechecks the bytes before it hands them to the host.
