# Share a file and withdraw it

[Open Share](https://oyster-media.loftwah.workers.dev/apps/maestro-share/) with the private Oyster account. Choose **Live library**. An owner can add a JPEG, PNG or WebP up to 4 MiB. Use a sample you can share, including embedded metadata. Check the preview, credit, alt text and rights before confirming. The original becomes available to members of this installation.

Open the card and choose **Shortlist**. **Save to Oyster** stores up to 200 references against your member ID. Open the list from another signed-in browser with **Open Oyster list**. A stale session must open the latest list before saving. Imports merge with local picks. Review those picks before saving. **Save shortlist** gives you a portable file containing references. It does not contain images.

Leave a preview open. In the owner's other browser choose **Withdraw artwork** and confirm. Try **Save image** on the old preview. The app checks the record and reads the file again, so it refuses the download. Withdrawal deletes the active image parts and retains the ID for stale lists. Previously delivered bytes, screenshots, backups and independent archive assets can survive. Replacing a withdrawn file requires a new upload and ID.

## What the host enforces

The installation stores live submissions separately from the 3,859-record archive. The public Maestro catalogue and its moderation rules remain separate. Only a member with the owner role can submit or withdraw. Authority comes from the host caller. Workflows cannot do this. Review delegated member access too. An owner-authorised caller may have the same power as the owner's browser.

Only lookupArtwork is advertised to scoped agents. It returns approved metadata for a known ID. Shelf and file methods check member identity independently. An image is staged in 30,000-byte parts. Approval verifies the file format, dimensions, size and SHA-256. The browser decodes it. These checks cannot establish authorship or permission. A missing, changed or retired entry is left out of an imported list.

## Rebuild

Follow [the parent recovery instructions](../README.md). The same archive supplies the original and live builds. Compare library/legacy and library/modern against [the pinned digests](pins.json). The SQL suite checks a fresh store, owner controls, isolation, conflicting saves, expiry, withdrawal and the archived image fixtures. The browser fixture uses Playwright with ORIGINALS pointing at the rebuilt input after replacing its Share gallery.js in a disposable copy with library/legacy-client/bundle/gallery.js. Run node test-live.cjs from a disposable working directory using the absolute script path. It writes screenshots.

[Product acceptance](https://github.com/loftwah/mycelium/issues/37) still includes current Maestro catalogue ingestion, public boards, campaigns, feedback, identity and distribution. A successful private file test covers only the installation described here.

## Check an interrupted upload

If paired Share loses the reply after you choose **Add to live library**, keep the tab open. Choose **Check upload**. Share checks the same artwork ID, file digest, credit, description and rights. If the transfer never finished, Share can discard its unfinished parts. If the artwork is already live, it opens the live library without uploading another copy. If someone withdrew it, Share leaves it withdrawn.

The check belongs to this tab. After closing it, inspect the live library before starting another upload. If you lose owner access, refresh the library after access is restored.

On the [disposable trial host](../standard/RECOVERY.md#test-the-saved-examples-on-a-clean-host), run `node "$S/share-transfer.mjs"` from WORK after installing the paired release. Chromium and WebKit upload a generated PNG, simulate lost replies, compare the downloaded bytes and withdraw the chart. A second window tries to save the old preview. The test also simulates denied writes and reads. Both windows use one local owner account. Separate members and managed access require their own checks.
