# Keep a drawing through a reload

Open [LDraw](https://oyster-media.loftwah.workers.dev/apps/maestro-ldraw/). Choose **Save editable** to keep a file on your device. On smaller screens open More first. Refreshing loses unsaved edits.

A new account opens the Creator journey example. You can edit it immediately. LDraw saves it to your account only when you ask. Removing a draft leaves a blank canvas on the next visit.

**Draft → Save to Oyster** stores the whole drawing, including embedded images, in your signed-in member account. Wait for the saved version number before closing. LDraw opens that version automatically next time. Save again after editing. An editable drawing can be up to 20 MiB before compression. Keep LDraw open while it sends the parts. An interrupted upload leaves the last complete drawing in place.

To clear only the partial upload, choose **Draft → Discard unfinished upload** and confirm with **Discard upload**. Both saved versions stay available. Your open drawing stays on the canvas. If another window has started a different upload, LDraw refuses to discard it. Save an editable copy before reloading to see the latest draft.

Saving again replaces the unfinished upload. **Remove draft** clears both saved versions and any unfinished upload.

Choose **Download previous** to get the prior version as a file. Open the file to inspect it. **Remove draft** asks before removing both versions from Oyster. It leaves the open canvas intact. Another tab that has an older revision must download its changes before reloading. It cannot silently undo a removal.

## Check the installation

Use a test member without a saved draft. Open [the bound drawing](../examples/architecture-bound.excalidraw). Confirm that no draft exists before you choose to save. Save to Oyster. Refresh and choose Save editable without opening any file. Save a different drawing to Oyster and download the previous one. Run the comparison from the checkout.

    python3 tools/five/check-drawing.py reopened.excalidraw previous.excalidraw
    node tools/five/drawings/test.mjs

Expect 45 elements, four bound arrows and the embedded PNG in both files. The database test exercises two member IDs, an owner, unauthorised callers, invalid data, version conflicts and deletion. The server stores compressed data for each member. This is account access control. There is no end-to-end encryption. The server checks size and encoding. The client checks the decompressed scene with the original validator and tries the previous version on decode or validation failure.

The parent recovery command rebuilds both SDK packages in drawings. The original application remains in ldraw for comparison. The new release uses three hidden member methods and asks for no additional capabilities. Automatic local IndexedDB recovery still depends on the host frame allowing storage. Managed Team, physical devices and independent users remain open in [#38](https://github.com/loftwah/mycelium/issues/38).

The hosted bundle resolves its font base, architecture and composition previews, film and guide paths relative to the release instead of the origin root, so the app's path-scoped CSP allows every asset. The private archive lists the 18 architecture and 3 composition scene hashes but omits the scene files; the builder checks and packs the reviewed scenes from `restore/` as `.json`, because hosted bundled-HTML uploads reject `.excalidraw`. A local static server using the hosted CSP path mounts the editor, loads the library previews and inserts an architecture scene without refused requests.

## Check files without a connection

Open the bound example and disconnect after the canvas loads. Add a rectangle and save an editable file. Try a damaged import, cancel a valid replacement and reopen the saved edit. Move the Init box down. The two arrows should follow. Use Undo while the object is selected. The editor recalculates arrow endpoints. For this example check both binding IDs and measure the difference from the original endpoints at 100% zoom.

Export PNG and SVG from the whole drawing. Check Downloads before closing. If a save fails, leave the drawing open and retry. The toolbar reports the host response. The preview reports its own response below the controls. After the editor loads, you can export drawings offline with Cascadia, Comic Shanns, Excalifont, Liberation Sans, Lilita One, Nunito and Virgil. SVG files include the font subsets they use. This can increase the file size. Xiaolai fallback characters can require a connection. System fonts and emoji depend on the device. Confirm the font and image in the exported example using the command below.

    python3 tools/five/drawings/check-exports.py OUTPUT/local-*.svg
    python3 tools/five/check-drawing.py OUTPUT/local-*.excalidraw

For the browser tests use Playwright with an empty test account at 1300 × 950 and reduced motion. LDRAW_HOST is an absolute path to a private adapter exporting open(browser, releaseId). Return the signed-in page, the pinned frame f and call(method, input) for the draft status check. Keep credentials out of the checkout. Store the installed release ID as the active field in OUTPUT/local.log. Run both tests for chromium and webkit.

    node tools/five/drawings/exports.cjs OUTPUT chromium local
    node tools/five/drawings/offline.cjs chromium OUTPUT local

Use local only on a disposable installation. This mode rejects the first editable, PNG and SVG downloads in the frame and restores the host function for retries. Use remote on the private deployment to skip refusal injection. Both tests compare the draft before and after. The file check covers the bound example at the default 2× PNG scale.

## Compare the same drawing in both editors

Use a new disposable member on a loopback installation. Serve the original on 127.0.0.1 too. Open each editor in a fresh browser profile at the same viewport. Pass the original page and its main frame first, then the test page and its installed frame. Use a fresh pair of output directories per engine.

    const check = require("./tools/five/drawings/font-check.cjs");
    await check({ page: original, frame: original.mainFrame(), output: "reference", offline: false });
    await check({ page, frame: f, output: "installed" });
    check.compare("reference", "installed");

The check starts on Creator journey and replaces it with the bound example using seven font families. It rejects a stale edit and downloads three files through the toolbar. It checks the installed SVG against the reviewed fonts, compares the 45 elements, files and state apart from the source URL, and checks the PNG bytes. Keep the browser version and machine the same for both runs.

## Compare browser recovery

The original [storage module](https://github.com/loftwah/app-composer-ldraw/blob/8a55737070045b07eacba7b6caa364f26e7048d9/src/storage.ts) reads and writes IndexedDB. The [personal library](https://github.com/loftwah/app-composer-ldraw/blob/8a55737070045b07eacba7b6caa364f26e7048d9/src/App.tsx#L99-L114) uses localStorage. Losing either changes what people can expect after a reload. A drawing file and a saved member draft do not back up the personal library.

Set LDRAW_SOURCE to the pinned LDraw checkout and LDRAW_HOST to the isolated launcher helper with open(browser, releaseId). Run `node drawings/storage-check.cjs /path/to/local.log` from tools/five with the isolated install receipt. The control runs the original storage code on a fictional origin in a fresh browser profile. Only that disposable control receives a drawing and a damaged current record. The installed frame reports the three browser storage results. A successful diagnostic run can report SecurityError. That result leaves recovery open. If a future host permits storage, test isolation between users before relying on it.

## Personal library

Open the portfolio library, then **Personal library**. The library menu’s **Save to...** downloads a separate `library.excalidrawlib` file. Use **Open** in that menu to bring it back. Save again after changing your items. Refreshing the installed editor currently discards personal items. A drawing draft saves the drawing only.

The original [stock library](https://github.com/loftwah/app-composer-ldraw/blob/8a55737070045b07eacba7b6caa364f26e7048d9/src/presets.ts#L77-L90) regenerates seeds, timestamps, version nonces and bound label IDs. A fresh import could add a second copy of every built-in block. The adapter checks matching published stock IDs and the original creation date. It compares the item contents after normalising generated values and bound label references. Edits to text, positions, bindings and names remain distinct. Personal items use the native comparison.

Run `node drawings/test.mjs` for merge and storage checks. With the same LDRAW_HOST setup as the recovery check, run `node drawings/library-host.cjs /path/to/local.log` on a disposable isolated account. The test uses two fictional personal shapes, actual library downloads and the native file chooser. It checks reload in the same profile, fresh launch, import order, repeated import and an edited built-in. The refresh count before reimport measures whether automatic retention works. Successful file recovery alone cannot establish automatic retention.


### Test an interrupted save

Use an empty disposable installation on 127.0.0.1 with the same LDRAW_HOST setup as the storage check. Run `node drawings/discard.cjs /path/to/local.log`. The test creates two versions of the architecture drawing, sends the first part of a third save and reopens LDraw. Chromium and WebKit compare the editable drawing with the canvas before discard and check the previous download. WebKit also drops the reply after the host clears the upload. A second window replaces the pending upload during confirmation. The stale window must leave that replacement intact. The test clears its own fixtures after checking both versions.
