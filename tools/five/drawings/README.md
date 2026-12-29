# Keep a drawing through a reload

Open [LDraw](https://oyster-media.loftwah.workers.dev/apps/maestro-ldraw/). Choose **Save editable** to keep a file on your device. On smaller screens open More first. Refreshing loses unsaved edits.

**Draft → Save to Oyster** stores the whole drawing, including embedded images, in your signed-in member account. Wait for the saved version number before closing. LDraw opens that version automatically next time. Save again after editing. The compressed limit is 45,000 bytes per save. Keep larger drawings as editable files.

Choose **Download previous** to get the prior version as a file. Open the file to inspect it. **Remove draft** asks before removing both versions from Oyster. It leaves the open canvas intact. Another tab that has an older revision must download its changes before reloading. It cannot silently undo a removal.

## Check the installation

Use a test member without a saved draft. Open [the bound drawing](../examples/architecture-bound.excalidraw). Confirm that no draft exists before you choose to save. Save to Oyster. Refresh and choose Save editable without opening any file. Save a different drawing to Oyster and download the previous one. Run the comparison from the checkout.

    python3 tools/five/check-drawing.py reopened.excalidraw previous.excalidraw
    node tools/five/drawings/test.mjs

Expect 45 elements, four bound arrows and the embedded PNG in both files. The database test exercises two member IDs, an owner, unauthorised callers, invalid data, version conflicts and deletion. The server stores compressed data for each member. This is account access control. There is no end-to-end encryption. The server checks size and encoding. The client checks the decompressed scene with the original validator and tries the previous version on decode or validation failure.

The parent recovery command rebuilds both SDK packages in drawings. The original application remains in ldraw for comparison. The new release uses three hidden member methods and asks for no additional capabilities. Automatic local IndexedDB recovery still depends on the host frame allowing storage. Managed Team, physical devices and independent users remain open in [#38](https://github.com/loftwah/mycelium/issues/38).
