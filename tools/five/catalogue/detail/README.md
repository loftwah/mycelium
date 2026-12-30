# Artwork detail in Share

The original controls come from App Composer revision 63098aa11c44a7efcf827f570114a760396b003e.

- [Focus mode](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/share-focus.ts) supplies zoom, close, Escape and focus restoration.
- [Gallery actions](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/share-gallery.ts#L22-L135) supply copy and selection fallback. The local mount wraps lines 22–135. A caption starts with the original caption or title. Copy appends credit and the canonical artwork link.
- [Gallery styles](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/styles/share-gallery.css#L779-L889) supply the focus layout. The local styles adapt its colours and controls to the installed gallery.

The detail adapter follows the verified image in the format picker. It does not download a replacement from a public URL. Save preview and Save image reuse the gallery's existing integrity and file checks. Reactions use the same member records as the gallery tiles. Closing the artwork discards the caption edit.

For the isolated test, set SHARE_HOST to the local Oyster helper, CATALOGUE to the verified list.json and supply the proof directory containing share/local.log. Run `node catalogue/detail/host.cjs RUN` from tools/five. The test toggles and resets both reactions in the isolated account. It substitutes an in-memory clipboard with success and refusal modes. An actual system clipboard and physical device still need testing.

## Post kits

[Maestro’s artwork page](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/components/ShareArtworkDetail.astro) defines the file order, revision links and post brief. The installed app uses its post helpers and ZIP writer. The provenance note identifies the installed snapshot. Maestro checks availability again on its server. A local hash match cannot establish that an artwork is still available.

Bundled and restored originals can go straight into a kit. For other pieces, choose the original after downloading it from Maestro. The file stays on the device. Verification uses the full catalogue SHA-256 for 193 records, a 16-character SHA-256 prefix from 2,178 Woodhouse filenames and a Git object ID and byte count for the other 1,488. To reproduce objects.json, look up each remaining original under public plus its URL pathname in the [Woodhouse tree](https://github.com/loftwah/woodhouse-new/tree/39a1294c53b2f16ccae17af6365c7914b1d40c5f). Key each pair by artwork ID. A filename prefix alone provides weaker evidence than the full digest.

Run `node catalogue/detail/kit-host.cjs RUN FIXTURES` with the same isolated host and restored archive. FIXTURES contains Maestro originals and reference packages named by artwork ID with .png and .zip extensions for woodhouse-art-1326, composer-media-studio and share-edition-liferaft-recover-one-sticker. Generate each ZIP from the pinned Maestro buildArtworkPackage and artworkPostText functions with the revision-bound original. The test checks every manifest field except the source note against Maestro, checks the snapshot disclosure separately, compares the actual file contents and rejects mismatched input. It also exercises bundled and restored originals. Browser tests block external navigation and use an in-memory clipboard. They cannot establish live link behaviour or managed installation.
