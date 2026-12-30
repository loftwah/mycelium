# Artwork detail in Share

The original controls come from App Composer revision 63098aa11c44a7efcf827f570114a760396b003e.

- [Focus mode](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/share-focus.ts) supplies zoom, close, Escape and focus restoration.
- [Gallery actions](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/share-gallery.ts#L22-L135) supply copy and selection fallback. The local mount wraps lines 22–135. A caption starts with the original caption or title. Copy appends credit and the canonical artwork link.
- [Gallery styles](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/styles/share-gallery.css#L779-L889) supply the focus layout. The local styles adapt its colours and controls to the installed gallery.

The detail adapter follows the verified image in the format picker. It does not download a replacement from a public URL. Save preview and Save image reuse the gallery's existing integrity and file checks. Reactions use the same member records as the gallery tiles. Closing the artwork discards the caption edit.

For the isolated test, set SHARE_HOST to the local Oyster helper, CATALOGUE to the verified list.json and supply the proof directory containing share/local.log. Run `node catalogue/detail/host.cjs RUN` from tools/five. The test toggles and resets both reactions in the isolated account. It substitutes an in-memory clipboard with success and refusal modes. An actual system clipboard and physical device still need testing.

## Post kits

[Maestro’s artwork page](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/components/ShareArtworkDetail.astro) defines the file order, revision links and post brief. The installed app uses its post helpers and ZIP writer. The provenance note identifies the installed snapshot. Maestro checks availability again on its server. A local hash match cannot establish that an artwork is still available.

Bundled and restored originals can go straight into a kit. For an individual piece you can also choose a matching original on the device. That choice stays local. It does not install the file for other members.

### From artwork to a campaign

Open a public artwork. **Inspect link preview** uses the Maestro artwork page and its preview image. **Find similar** and **Preview posts** open the corresponding Maestro pages. The [original artwork page](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/components/ShareArtworkDetail.astro#L204-L223) offers Calendar when both the project and source URLs exist. The installed app carries the artwork ID and revision through the [invited sign-in route](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/lib/share-calendar-entry.ts). Maestro checks access. Opening the link creates no calendar entry.

**Open campaign kit** opens the matching installed campaign over the artwork. Close the kit to return to the artwork. On the disposable installation, run `node "$S/calendar-entry.mjs" "$APP_COMPOSER" "$INPUT/list.json"` from the trial directory with Node 24. APP_COMPOSER points to the original checkout at 63098aa. The test compares the whole catalogue against the original functions, then opens all six campaign kits and two additional artworks with keyboard and emulated touch. It checks the links without signing in or posting.

### Use in Media Studio

Open a public artwork and choose **Make social sizes** or **Use in Media Studio → Open in Studio Image Tools**. Both links use the [Maestro artwork reference](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/components/ShareArtworkDetail.astro#L55-L59). Studio asks before loading the original. Check the reuse rights and source record. If the artwork has changed, reopen the current artwork in Maestro before using it.

For a Studio project, copy the Woodhouse asset ID or select it manually when clipboard access is unavailable. For a bundled Composer image, use the file upload instructions. The JSON brief and credited text use the same files as the post kit controls. Private submissions have no public handoff.

On a disposable installation, run `node "$S/studio-handoff.mjs" "$INPUT/list.json"` from the trial directory. S points to tools/five/standard and INPUT contains the verified original catalogue. The test blocks external pages. Check the live destination separately with a public example and confirm the selected revision before loading it.

### Install originals for members

Only the owner can restore original artwork. Check current availability and permission for each file before sharing it. Under Archive, open **Restore original artwork files** and choose the files. **Restore selected originals** sends matching files to the installation. The owner can stop and select the same files again. The app identifies each file by its content and checks the completed copy after reading it back. Members can download it. A matching file can supply more than one catalogue entry when the bytes are identical.

Open the artwork, expand **Original files and post kit** and choose **Save installed original** or **Post kit (ZIP)**. The Maestro link remains available for checking the live revision. A thumbnail or crop preview cannot replace the original. The installation accepts originals up to 32 MiB and the ZIP writer accepts an original up to 7 MiB. A successful restore does not confirm live availability, continued permission or sufficient storage for the whole collection. There is no automatic withdrawal sync.

### Rebuild the original file checks

The 193 campaign originals use the SHA-256 in Maestro. For Woodhouse, 2,178 originals use the full SHA-256 from the [three campaign manifests](https://github.com/loftwah/woodhouse-new/tree/39a1294c53b2f16ccae17af6365c7914b1d40c5f/public/campaign). The remaining 1,488 use the Git object ID and byte count under public plus the original URL pathname in that same tree. Those pairs live in objects.json. No original image bytes belong in the reference files.

From tools/five, set CATALOGUE to the verified list.json and CAMPAIGN to the matching Woodhouse public/campaign directory. A changed input requires review before replacing a reference.

```sh
node catalogue/detail/original-hashes.mjs "$CATALOGUE" \
  "$CAMPAIGN/20261114-asset-library/manifest.json" \
  "$CAMPAIGN/20261114-atlas-lab/manifest.json" \
  "$CAMPAIGN/20261114-commissions/manifest.json" > "$WORK/checked-originals.json" &&
cmp "$WORK/checked-originals.json" catalogue/detail/originals.json
```

Run `node catalogue/detail/kit-host.cjs RUN FIXTURES` with the same isolated host and restored archive. FIXTURES contains Maestro originals and reference packages named by artwork ID with .png and .zip extensions for woodhouse-art-1326, composer-media-studio and share-edition-liferaft-recover-one-sticker. Generate each ZIP from the pinned Maestro buildArtworkPackage and artworkPostText functions with the revision-bound original. The test checks every manifest field except the source note against Maestro, checks the snapshot disclosure separately, compares the actual file contents and rejects mismatched input. It also exercises bundled and restored originals. Browser tests block external navigation and use an in-memory clipboard. They cannot establish live link behaviour or managed installation.

## Cropping and image sharing

The [Maestro crop controls](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/components/ShareArtworkDetail.astro#L159-L186), [framing code](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/share-framing.ts) and [image actions](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/share-artwork-image.ts) are pinned under images. The adapter supplies a verified preview and saves the canvas during the tap. In the embedded browser the original asynchronous download sometimes failed on the second save. Test consecutive downloads and measure phone responsiveness before release.

The preview URL equals the original URL for 192 pieces. The workshop campaign supplies its own exact preview for it-kept-working. The remaining 3,666 need their Woodhouse detail previews. Gallery thumbnails have different pixels. The file picker verifies 1,440 Woodhouse filename prefixes, 2,226 Git object IDs and lengths from the same Woodhouse tree as the originals, and the SHA-256 of public/campaign/it-kept-working-20261204/preview.jpg. The per-artwork picker is a local fallback when the matching preview is unavailable. It sends nothing. The owner restore action below writes to the installation.

Run `node catalogue/detail/images/check.cjs RUN FIXTURES` with the isolated test environment above, APP_COMPOSER at the pinned checkout and SRC at the verified client input directory. Save the two revision-bound previews as composer-media-studio.preview and woodhouse-art-1326.preview under FIXTURES. The reference page runs Maestro's framing function directly in the same browser. The app side must download real PNGs with identical names, dimensions and contents for all five formats, including transparent margins. The test also checks reset and wrong-file rejection. Clipboard and native sharing use test doubles. A device share sheet and permission refusal still need verification.

## Colour study

[Maestro’s colour study](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/pages/share/artwork/%5Bid%5D/palette.astro) uses the same preview as Crop a copy. Pick colours opens the original five-swatch controls when those bytes are available. The build supplies the canonical Maestro palette URL to the sampling code so a copied link can be opened outside the embedded frame. Paste a link under Open a palette link to restore its points for the same piece. A changed revision starts a fresh selection.

Use the crop fixtures and environment to run `node catalogue/detail/palette/check.cjs RUN FIXTURES`. The reference browser runs the original Maestro colour-study.ts with local artwork and font responses. The test uses an adapted copy of the original desk markup for both pages. It compares initial colours and the keyboard edits from the same coordinates, copied text and downloaded CSS and PNG bytes. Native clipboard access, a live recipient opening the URL and a visual comparison of the complete pages remain open.


## Restore once for all members

In Archive, an owner opens **Restore previews for crops and colours**, selects the public Maestro previews and chooses **Restore selected previews**. Share matches the contents even if two pieces have the same filename. The selected files must be the original previews. A thumbnail, a newly encoded image or a private upload will not supply the required bytes. Only matching files go to this installation. Stop finishes the current request. Select the files again to retry. The reader checks the assembled bytes before enabling the image tools.

A member can reopen Share, choose a restored artwork and use **Pick colours** or **Crop a copy** immediately. Missing previews still require the matching local file. A separate stored preview becomes unavailable when the installed catalogue drops its ID or changes its expected image digest. This snapshot cannot see a withdrawal from a live source. Restoring the application code alone does not restore the image database.

Run `node catalogue/detail/images/restore.cjs RUN FIXTURES` on a disposable loopback installation with the two public comparison previews. Run the crop and colour checks above with RESTORED_DETAILS=1 to require automatic lookup. Set SHARE_TOUCH=1 when the WebKit host adapter opens a touch-enabled browser context. Check a fresh session and preserve the separate physical device and managed Team tests in #37.

Run `node catalogue/detail/images/originals.test.mjs "$BUILD/paired/share/backend" "$FIXTURES"` from tools/five to exercise the generated backend with the same three source images and separate SQLite test identities. A member can read completed originals. Only the owner can restore them. A stored original must never fill the corresponding preview slot.
