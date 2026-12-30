# Artwork detail in Share

The original controls come from App Composer revision 63098aa11c44a7efcf827f570114a760396b003e.

- [Focus mode](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/share-focus.ts) supplies zoom, close, Escape and focus restoration.
- [Gallery actions](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/share-gallery.ts#L22-L135) supply copy and selection fallback. The local mount wraps lines 22–92 and 122–135. A caption starts with the original caption or title. Copy appends credit and the canonical artwork link.
- [Gallery styles](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/styles/share-gallery.css#L779-L889) supply the focus layout. The local styles adapt its colours and controls to the installed gallery.

The detail adapter follows the verified image in the format picker. It does not download a replacement from a public URL. Save preview and Save image reuse the gallery's existing integrity and file checks. Reactions use the same member records as the gallery tiles. Closing the artwork discards the caption edit.

For the isolated test, set SHARE_HOST to the local Oyster helper, CATALOGUE to the verified list.json and supply the proof directory containing share/local.log. Run `node catalogue/detail/host.cjs RUN` from tools/five. The test toggles and resets both reactions in the isolated account. It substitutes an in-memory clipboard with success and refusal modes. An actual system clipboard and physical device still need testing.
