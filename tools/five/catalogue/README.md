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

## Recover the gallery previews

The Share gallery has 193 bundled thumbnails. Another 3,666 come from the public Woodhouse catalogue. To restore those from a matching snapshot, rebuild list.json with tools/five/share/recover-assets.py. From the repository root run the following with private paths and a new output file.

```sh
node tools/five/catalogue/preview-pack.mjs /path/to/list.json /path/to/cache /path/to/gallery.share-previews
```

The packer checks the catalogue digest and every image. It can fetch missing thumbnails and reuse a verified cache. Keep the 347,384,155 byte pack and cache outside Git. A changed or withdrawn item needs review before another installation. A saved snapshot cannot detect changes at the source.

In an authorised Share installation, the owner selects the pack and chooses **Restore previews**. The browser verifies the pack before sending image parts. Stop waits for outstanding writes. Select the same pack after reopening and choose **Restore previews** again to skip complete images. A thumbnail proves nothing about availability of the original, alternate formats or print quality. Recover full files separately.

For isolated host checks, preview-restore.cjs takes the proof folder and absolute pack path. It writes the full collection. Run preview-test.cjs with the proof folder to check damaged input, gallery display and sample downloads in Chromium and WebKit. Both need SHARE_HOST set to the isolated Share test helper and Playwright available.

## Repair the picture named by Spin

If Spin identifies a pick it cannot verify, keep the draft open. Give the owner the artwork ID in parentheses. A permission refusal needs a separate access check. Changing preview files cannot grant access.

The owner should check that the picture still belongs in the current public catalogue. In Maestro Share, open Archive and expand **Restore gallery previews**. Choose the matching preview pack. Enter the artwork ID and choose **Repair preview**. This writes just that public preview, even if all its parts were already present. Share checks the complete saved image against the catalogue before showing **Verified** with its ID. Return to Spin and review the original invitation again. Review the pictures and order before replacing the draft.

An empty ID restores all missing previews in the pack and skips entries already counted as complete. The pack may contain a subset of the gallery. To build one, append the requested artwork IDs to the packer command. It keeps each original catalogue slot. An unknown or repeated ID stops the build. If a work has been withdrawn, leave it out and ask the sender for an updated board.
