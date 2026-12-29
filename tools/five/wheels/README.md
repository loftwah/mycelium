# Editable wheels in the installed Spin editor

Choose the number of rounds. Open Edit wheel, change the question and choices, then expand Saved wheels. Choose Save this wheel. Download wheels saves a readable file with the whole collection, including any disabled choices. Save the latest edits before downloading. Reloading clears the window. Keep the file somewhere private.

To restore, open Saved wheels and Load file. Check the preview, choose Add wheels and open a saved wheel from the list. A matching copy is skipped. A conflicting version blocks the entire import. To compare two versions, open the other file in a separate window. Removing a wheel leaves the current draft and downloaded files alone.

This is a local file workflow for the installed frame where IndexedDB.open failed in Chromium and WebKit. It makes no account copy. Normal first-party contexts retain their original storage path. The file excludes unsaved drafts, draw history, favourites, recent presets, taste settings and location preferences. Do not put confidential information in the choices. An editable wheel cannot restore an in-progress draw or poster credits.

The build inserts editor.js into the upstream editor using stage.cjs. It reuses the editor's revision checks, 24-wheel limit and existing save, duplicate and remove controls. The test uses Playwright. Set SPIN_HOST to an absolute path to a trusted adapter exporting open(browser, releaseId) returning page and f for the installed frame. Run node test.cjs with an evidence directory containing spin/local.log for the release and a second argument of local or remote. Each test opens a new browser context to recover the file.
