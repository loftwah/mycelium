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
