# Editable wheels in the installed Spin editor

Choose the number of rounds. Open Edit wheel, change the question and choices, then expand Saved wheels. Choose Save this wheel. Download wheels saves a readable file with the whole collection, including any disabled choices. Save the latest edits before downloading. Reloading clears the window. Keep the file somewhere private.

To restore, open Saved wheels and Load file. Check the preview, choose Add wheels and open a saved wheel from the list. A matching copy is skipped. A conflicting version blocks the entire import. To compare two versions, open the other file in a separate window. Removing a wheel leaves the current draft and downloaded files alone.

This is a local file workflow for the installed frame where IndexedDB.open failed in Chromium and WebKit. It makes no account copy. Normal first-party contexts retain their original storage path. The file excludes unsaved drafts, draw history, favourites, recent presets, taste settings and location preferences. Do not put confidential information in the choices. An editable wheel cannot restore an in-progress draw or poster credits.

The build inserts editor.js into the upstream editor using stage.cjs. It reuses the editor's revision checks, 24-wheel limit and existing save, duplicate and remove controls. The test uses Playwright. Set SPIN_HOST to an absolute path to a trusted adapter exporting open(browser, releaseId) returning page and f for the installed frame. Run node test.cjs with an evidence directory containing spin/local.log for the release and a second argument of local or remote. Each test opens a new browser context to recover the file.

## Resume an unfinished wheel

Open Edit wheel and expand Unfinished wheel. Choose Download draft. The draft preserves the question, rounds and every choice, including blank and switched-off entries. It does not need two active choices. The download is readable JSON. Save this file before closing or reloading the installed app.

Favourites, recent presets and food preferences are one optional group. Your area has a separate checkbox. Both start off and reset after each export. Text you type directly in the question or choices is always included.

In a fresh window choose Load draft, inspect the question, list and settings and choose Replace draft. Omitted settings stay as they are. Undo import restores the previous working draft and settings until the next edit. An imported draft has no authority over a saved copy, score, owner key or artwork. Save it as a new wheel when ready.

The installed editor keeps preferences in memory for this window. It never writes these files to the member database. The scope is the editor. Instrument projects, result receipts, unfinished series and saved wheel collections each have separate controls.

Use draft-test.cjs with the same host adapter and arguments as test.cjs. Use fictional settings on a test installation. Confirm the personal fields stay out of the default download, the optional fields reset, the original blank question remains blank, a malformed file leaves edits alone, changing the editor invalidates a preview and a previous import can be undone.

## My Oyster wheels

In Edit wheel, open My Oyster wheels. Save new copy stores the current question, round count and every choice in this installation for your signed-in member. A blank or incomplete draft works too. Favourites, recent presets and food preferences are optional. Your area has a separate switch. Both switches start off and reset after a save. A question or choice can itself contain personal information. Leave this section alone for file-only use.

On another browser sign in with the same account. Choose a copy and Preview. Check the list in Unfinished wheel before choosing Replace draft. Undo import restores the previous editor state until the next edit. A copy is independent of the live score, a Share board and the local saved wheel list.

Update selected replaces that whole copy after confirmation, including removing any optional fields you leave unchecked. A newer change or deletion in another window prevents a stale write. Refresh list to compare, or Save new copy to preserve your edit separately. Remove asks for confirmation and leaves the current wheel open. Each member can keep 24 copies. Edits are manual. Closing the app does not save changes.

The backend uses member-scoped SQLite rows and conditional revisions. No new host grant is required. The four private methods refuse non-member actors and workflows. Run member-test.mjs with Node 24 to test two simulated accounts and storage limits. account.cjs uses SPIN_HOST and the same proof directory and target as test.cjs. It opens two browsers with one signed-in identity and cleans up its own test copies.

## Draft recovery

Open Edit wheel → Draft recovery. Start autosave keeps one separate recovery draft in this Oyster account. It saves the current question, round count and every choice, even disabled or blank entries. Any personal text typed there travels with it. The server refuses area and preference fields. Wait for Saved before closing. The 24 named copies and local files are independent.

In another window choose Preview draft and review the changes under Unfinished wheel. Replace draft loads it. Starting autosave again asks before replacing existing work. Changing to a different wheel stops autosave. Stop autosave leaves the last confirmed draft in the account. Clear recovery asks before deleting it. Both leave the open editor intact.

The editor waits 650 ms after an edit and serializes writes against the last confirmed revision. An interruption or conflicting change stops saving. Use Check for changes to see the current account version. Download any local work you want to keep before replacing it. Closing before a save finishes can lose the last edit. A request already sent can finish after Stop.

Run recovery-test.cjs with a proof directory and local or remote as for account.cjs. Use a test member with an empty recovery slot. The local test also interrupts a save in the browser. The test refuses to replace an existing recovery draft.
