# Restored LDraw library scenes

The private client archive includes `architecture/manifest.json`, the
`architecture/*/preview.webp` previews and the `compositions/*.webp` previews,
but it omits the reviewed `.excalidraw` scene files. The Maintained LDraw
builder restores these files into the bundle so library previews and insertion
work in the hosted release. Hosted bundled-HTML uploads reject the
`.excalidraw` extension, so the builder packages the unchanged scene bytes as
`.json` and updates the library scene paths to match.

Provenance: the reviewed `dist/architecture/*/overview.excalidraw` and
`dist/compositions/*.excalidraw` files from `loftwah/app-composer-ldraw` at
`3f0e84c`. Every architecture file is checked against its `sceneSha256` in the
archive's `architecture/manifest.json`; the three composition files are checked
against the `sceneSha256` values embedded in the app bundle
(`stage`, `intro`, `walkthrough`). Do not edit these files without updating and
reviewing the corresponding pins.
