# Linkarooie collections in Oyster

[Open Linkarooie](https://oyster-media.loftwah.workers.dev/apps/maestro-profile/). Choose **My collection**. The profile underneath is a reference copy. The collection belongs to the signed-in member. Saving a local copy of the reference profile never changes the original website.

1. Give your collection a name, introduction and handle. Choose a theme and layout.
2. Add two cards. Mark one Published and pin it. Leave one as a draft. Try a tag with a citation or an achievement with a date.
3. Preview the profile. Check that only the published item appears. **Save draft** keeps the collection in your account.
4. **Show in Oyster** asks for confirmation. It makes a snapshot available inside this installation, including to authorised profile readers. In another browser, enter the handle and choose **Open profile**.
5. Change the title and save the draft again. Refresh the second browser. Readers should still see the earlier title until you show the new snapshot. **Hide from Oyster** stops new reads. Existing copies and open pages can remain. Use Refresh to check again.

## Pictures

Choose My collection → Pictures. For each slot, choose Fill from centre or Fit whole picture before choosing the file. Fit keeps the entire image with dark margins. The editor accepts JPEG, PNG or WebP files up to 10 MiB and 24 million pixels. It draws a new JPEG for the portrait (320 × 320), banner (1500 × 500) or social preview (1200 × 630). Transparent areas have a dark background. Keep your originals.

Use Preview and expand Social preview to check all three. Save draft keeps the pictures private until you confirm Show in Oyster. Members can keep a copy. A scoped agent receives the published text and links without the attached image data. Hide from Oyster stops fresh reads. Choosing a new picture or removing one leaves the current reader snapshot alone until you show the profile again. Undo and Redo work on picture changes.

## Review a suggested card order

In **My collection → Cards**, choose **Review suggested order** on a profile you have shown in Oyster. Paste the proposed JSON and choose **Compare order**. Check the card names, destinations and position changes. **Apply to draft** changes only your open editor. Undo restores the previous order. Preview before saving. Readers see the new order only after a separate **Show in Oyster** confirmation.

A caller with read access can use `readProfile` to get the shown revision and published card IDs. Pass the handle, that version and the complete list of published IDs in the desired order to `suggestCardOrder`. Return the `proposal` string to the creator. The method makes no writes. Its move numbers refer to the shown cards. The editor shows positions in the complete collection, leaving hidden and draft cards in place. Pinned cards and groups retain their presentation rules.

An order requires the revision currently shown to readers. A changed draft, withdrawal or newer revision invalidates the review. Resolve your edits before starting again. No profile changes are needed to dismiss a suggestion.

Run `db-tests/sdk.mjs` with the two SDK directories to check caller permissions. On a disposable loopback installation with an empty profile, set `LINKAROOIE_HOST` as for the comparison checks and run `node browser-tests/order.cjs /path/to/release.json` for desktop and touch review.

## Recover edits

**Files** exports a Linkarooie collection (version 2 with pictures, version 1 without), including private drafts and hidden entries. Keep it private. Settings files use the narrower original linkarooie.profile-settings format. Import requires a review and changes only the local editor until you save. An older app cannot read a collection with embedded pictures. Before downgrading, export the full collection, then remove pictures and save the text-only draft. Hide any visible picture snapshot before downgrading. A stale save refuses to overwrite a newer revision. Export your edits before reloading.

A member can clear their own saved draft after hiding the profile. A revision record remains so an earlier tab cannot recreate the draft with an outdated save. Handles can be used again after withdrawal.

## Source and limits

The [original Worker](https://github.com/loftwah/creator-hub-showcase/tree/eb7bc26531f26f99416aa5dde55869b8bd2d2bbe) supplies the MIT profile, tag and date rules and the presentation symbols. The private adapter uses host identity instead of browser-provided account IDs. It checks 64 cards, eight pinned picks, 12 profile tags and eight achievements. The document limit is 512 KiB of UTF-8 JSON. Large transfers use staged writes, revision checks and bounded reads. Transfers expire after 30 minutes. Each part of a read must still match the same visible content. A scoped agent can request a small visible profile by handle. Large responses require member access and return 413 to an agent.

Image addresses remain references. The reader displays attached copies, with initials when the portrait is absent. Oyster does not fetch external image addresses or change the social metadata on your public website. The live Here / there invitation, approval, revocation and outage paths, public publishing, independent human and device checks remain open in [#40](https://github.com/loftwah/mycelium/issues/40).

## Rebuild and check

Follow [the recovery instructions](../README.md). Use collection/legacy/dist or collection/modern/dist with the matching Oyster version. The verifier checks both package digests, the SQLite behaviour and both Agar method contracts. For optional browser checks use a disposable working directory and set NODE_PATH to the installed Playwright and axe-core dependencies. Install Chromium and WebKit. Set STUDIO to this source directory and OUT to the recovery output. Screenshots stay in the working directory.

```sh
LINKAROOIE_IMAGE="$OUT/input/projects/profile/bundle/brand/linkarooie-icon-20261018-180.png" node "$STUDIO/browser-tests/editor.mjs"
node "$STUDIO/browser-tests/reader.cjs" "$OUT/collection/legacy-client/bundle"
```

The browser fixtures use simulated clipboard and file actions. Verify file saving and member authority separately on the installed app. Keep all acceptance trials fictional.

## Make a profile card

Choose **My collection → Pictures**. Choose a layout and make a card. Preview the result beside your current social image before applying it. Cancel keeps the original. Apply changes the local draft. Undo restores the previous picture. Save draft and Show in Oyster are separate actions.

**Save PNG** keeps the 1200 × 630 original. The profile holds a smaller JPEG to fit the existing collection format. **Save card ZIP** keeps the exact PNG, a recipe and a receipt. Anyone holding this file can read its text and see the rendered pictures. The ZIP excludes source images. Images in the recipe refer to the attached JPEG copies. Keep the collection too. Launch Kit can recover the finished PNG without the sources.

**Save text for Launch Kit** exports just the displayed name, handle, introduction, description and profile reference. Open that file in [Launch Kit](https://oyster-media.loftwah.workers.dev/apps/launch-kit/) under Profile card. Return the ordinary card ZIP through Open a Launch Kit card ZIP. Use the same profile text. An altered handle, name or introduction requires a fresh snapshot. The reference identifies those fields in this adapter. It cannot prove the author or verify an external account. Inspect the picture before choosing it. No public website, external asset or metadata is updated.

This uses the installed Launch Kit renderer, ZIP reader, hash checks, PNG validator and Space Grotesk subset. Font coverage and text fit still apply. A rejected card leaves the draft unchanged. The bundle includes the Launch Kit and Space Grotesk licences.

For checks use Node 24, Playwright and the fictional Poster Club collection supplied with private-five-0.14. Provide POSTER_CLUB as its absolute path and PROFILE_HOST as the absolute path to a private adapter exposing open(browser, releaseId). It must authenticate in the approved installation, select the requested frame and return page, f and call(method, params). Keep sign-in out of source. Set LAUNCH_KIT_RELEASE to the independently verified installed kit release ID. Use an empty test account. RUN/local.log must contain the expected Linkarooie release ID in active. Run each handoff on the private service with the corresponding local or remote browser output.

    node browser-tests/cards-test.cjs RUN remote
    python3 browser-tests/verify-cards.py RUN/remote-chromium RUN/remote-webkit
    node browser-tests/cards-handoff.cjs RUN remote chromium
    node browser-tests/cards-handoff.cjs RUN remote webkit

Set `CARD_BURST=1` for the first command to request twelve additional copies of the first card ZIP in each browser. Each copy must match the first file byte for byte. The browser may drop a rapid series even after Oyster accepts a save. Card export buttons pause for 350 ms after each request. Check Downloads before closing the editor. If the file is missing, wait a moment and try again.

## Member postcards

Open a visible profile by handle. Choose **Here / there · Postcards**. Only that profile’s owner can choose **Accept postcards**. The invitation lasts until the owner pauses submissions or shows a new profile version. A member can send a message with an optional PNG. The owner reviews each postcard. **Approve** keeps the postcard private. **Show in guestbook** adds it to **See approved postcards** for other members. **Feature** includes it there and in the featured list. **Withdraw** removes it on the next read. Images already viewed or saved by a reader cannot be recalled.

Postcards belong to a member and handle. A different member claiming the same handle receives an empty guestbook. Hiding the profile also hides the guestbook. Showing it again under the same account and handle restores listed and featured postcards. Withdraw individual postcards before hiding to keep them off future versions. Pausing submissions leaves existing postcards visible. Rejection and withdrawal clear the stored picture. The separate guestbook retains messages, member references and review history, even if the collection draft is cleared. Collection exports and agent reads omit postcards.

### Take a postcard to another device

Open a shared profile and choose **Write about a piece**. Pick a published link, then write a note. Its title and the separator count toward the 160 characters. **Download postcard draft** saves mara-postcard.json. Nothing goes to the owner.

Choose **Leave a postcard** while the guestbook accepts submissions. On a blank card, open **Keep editing on another device** and load your file. Check the preview. You can add a photo, move the crop and download another draft. That private file includes the alias and the whole picture, including the edges outside the crop. The longest side is at most 1600 pixels. Anyone with the file can see it. Sending requires a separate permission check.

The v1 handoff follows creator-hub-showcase eb7bc26 and creator-hub-guestbook 8b87470. Run browser-tests/topic.cjs with a legacy receipt and LINKAROOIE_HOST on an isolated, empty account. It shows and removes a fictional profile. Run browser-tests/postcards.cjs with the client bundle and output folder for the separate owner and visitor simulation. The approval step stays private until the owner explicitly lists or features a postcard. Independent managed use remains open.

### Check a submission

Keep the submission reference. Open **Check a postcard submission** on the same profile with the same membership. Enter the reference and choose **Check receipt**. A receipt confirms the original submission. It reveals neither the picture nor the moderation decision. It remains valid after deletion.

If a write loses its reply, both forms look up the reference without repeating the write. If the lookup also fails, keep the reference before leaving the page. The finished PNG and message form reuses the same reference when you retry unchanged in that form. The original editor asks you to check before resending. After a reload, check the reference manually. A missing receipt can mean the first request is still in progress.

These checks cover the private member adapter. The separate Guestbook provider contract, public codes and cross-service reconciliation remain open.

## Unreleased editor and transfer work

The original [Here / there editor](https://github.com/loftwah/app-composer-guestbook/tree/a332a106a8193a1b7381c8c871d0c165e21f3199/src) supplies the form, image placement, postcard renderer, photo validation and PNG encoder. This directory includes its MIT code and original station illustration. The private adapter mounts the workbench inside a profile, isolates the styles and hands the finished card to the signed-in member transport. The current invitation authenticates a member. The original visitor code, public wall and separate provider remain open in [#57](https://github.com/loftwah/mycelium/issues/57).

The editor accepts JPEG, PNG and WebP up to 10,000,000 bytes on the device. It keeps the 1200 × 900 local copy and reduces the review copy to at most 100,000 bytes. A separate control sends a finished PNG or plain message. The standalone PNG validator accepts up to 1 MiB. Keep these limits separate. Use fictional records only.

Large transfers use at most 117 parts. A member can have one unfinished transfer. Its parts expire after 30 minutes and get removed on the next staged write. Cancellation and successful completion remove the parts immediately. A failed connection can delay cleanup. The guestbook stops taking submissions at 16 pending postcards or 200 stored records across all members for the same owner and handle. Reviewing a pending postcard frees a place in the queue. Rejected and withdrawn records still count towards storage. Choose **Review postcards**, then **Delete postcard**. Cancel leaves the card untouched. **Delete permanently** frees one place, removes the card from both views and clears its stored picture. The private record retains the author, caption, member references and moderation history. Deletion cannot recall earlier downloads. The reader requests each image part under the current profile, membership and moderation state. Rejection and withdrawal remove the stored picture. This does not recall earlier downloads.

Run db-tests/sdk.mjs against both SDK directories to check capacity, stale invites and reopening. Run browser-tests/capacity.cjs with Playwright on NODE_PATH to test the controls with simulated responses. The full-photo test covers the byte boundary, control of staged writes, consent, a lost reply, cancellation, metadata removal, profile case, role checks and withdrawal during a read. Run browser-tests/postcards.cjs with Playwright on NODE_PATH and pass the built client bundle and a screenshot directory. The test uses two simulated members with the actual method handlers. Original-device and independent human use remain open.

## When two sessions edit the same draft

If Oyster reports a newer version, choose **Compare saved draft**. Check the link destination, title, description and visibility. Changes to different fields stay together. For each conflict, choose **Use saved value** or **Keep my edits**. Cancel leaves your draft alone.

**Apply to draft** changes the open editor. Check the order and visibility before you choose **Save draft**. Readers keep seeing the last profile you chose to show. If a save lost its reply, compare first. When the saved version already matches your work, you can leave it there. If someone removed the profile, export your edits before reloading.

Run `node db-tests/compare.mjs` for field, picture, removal and ordering cases. Run `browser-tests/compare.cjs` with the receipt and LINKAROOIE_HOST on a disposable installation with an empty test account. It writes and clears fictional drafts. Two sessions exercise repeated conflicts and a dropped save response in Chromium and WebKit. Managed Team use and physical devices still need verification.

## Reading a profile

Choose Featured or a group name to move to its heading. The other groups stay in place. Type in Find a link to narrow the list. A pinned link counts once even if it appears in two places. Clear restores the full list.

Dark theme changes your view. Use profile theme restores the creator’s choice. When the browser blocks local storage, Oyster saves only light or dark in the 64-byte reader-theme setting for your member account. This applies across profiles. Your choice does not edit the creator’s draft or shown version.

Run browser-tests/navigation.cjs with the legacy receipt and LINKAROOIE_HOST in a disposable loopback installation. Use a fresh test member. The test changes and clears that member’s reading preference and checks it from a separate browser context. The standalone reader test also covers browser storage.

Set ORIGINAL_GUESTBOOK to the absolute path of a trusted creator-hub-guestbook checkout at 8b87470 when running browser-tests/topic.cjs to include the original editor. This opens the downloaded draft in that editor with networking blocked, changes the caption and crop, downloads the result and reopens it in Oyster.

## Following a link

In this build, open a shared profile by handle and select a card, social link, citation, related link or achievement. The destination opens in a new tab. Choose **Preview** beside it to check or copy the full address first. Draft previews and external image addresses still offer preview and copy only.

Run `node browser-tests/destinations.cjs /path/to/legacy/receipt.json` with LINKAROOIE_HOST pointing to the disposable loopback test helper and an empty test account. The test shows a fictional collection, intercepts example.org locally, then hides and clears the collection after checking its handle and revision. Repeat navigation checks in managed Fungi before accepting #40.
