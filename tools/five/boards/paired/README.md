# Open a Share board in Spin

This build is for a Fungi desktop with both private Apps installed. Share sends two to four ordered public IDs and a mode. Spin resolves the choices from its own archive and presents the board for review. A request cannot start a draw or replace an open series. The Save buttons remain available for file transfer.

## Permissions and data

Spin can return the ordered comparison or the winning artwork to the installed Share. If the order in Share changed while the draw was running, review the incoming order and choose Replace board to apply it. Undo restores the previous order. The original public links remain available.

Both Apps declare `apps.open`. The isolated desktop supplies this when opening through the launcher. A standalone App page can lack an opening service. In that case the direct buttons stay hidden on both sides.

Spin declares `apps.call` for one operation, `boardPreview` on Maestro Share. That operation reads a complete published thumbnail in verified parts. It has no write path. It rejects original files, missing or partial previews, workflows and agents. The thumbnail catalogue is a frozen snapshot. It does not check the public service for withdrawals.

The desktop owner can inspect **Permissions for Spin** and check that the operation targets **Maestro Share**. After changing a switch, use **Save permissions** and check the persisted state. Without the permission a mixed board cannot open directly. The older file route still works with an exported board carrying the pictures. Member bookmarks store references and request pictures again when reopened. They can still reopen the draw without pictures if access is lost.

## Open a Spin invitation

Go to **Edit wheel** or **Edit slots**, expand **Unfinished wheel** and paste the full spin.loftwah.com invitation or a Maestro Share board link into **Spin invitation**. Choose **Review invitation**. Check the question, choices, rounds, wheel or slots, play mode and theme. Choose **Replace draft** to load it or **Cancel** to keep your own. **Undo import** restores your previous draft and appearance before another edit.

Links from [Edit a copy and Remix](https://github.com/loftwah/app-composer/blob/63098aa11c44a7efcf827f570114a760396b003e/src/browser/spin.mjs#L544-L549) include `edit=1` in the fragment. Paste one into Spin invitation and review it like any other draft. Applying it leaves the editor open. Cancel keeps the current draft.

For the stock disposable installation, run `node "$S/edit-copy.mjs" "$APP_COMPOSER"` in the trial directory with the original Maestro checkout at 63098aa. The test compares the installed review with the original question and entry order for all populated presets and distinct preset prompts. It uses mouse and emulated touch for custom, mixed, preset and illustrated copies. It also checks invalid flags, cancellation, undo, credits, order, skin and Quick Play.

The editor reads presets, mixes and custom wheel links locally. It keeps your area and preferences. Anyone with the link can read the choices. For a live draw use the spectator code.

A public Share board opens as a wheel. A Spin invitation carrying that board keeps the sender’s game mode. Review two to four thumbnails, titles, credits and archive IDs before replacing the draft. If the order or choices differ from this archive, Spin leaves your draft alone. For thumbnails held in Maestro Share, Spin needs permission to read Board preview. A saved board file can carry those thumbnails instead.

On a disposable local installation, run `node boards/paired/board-invite.cjs "$RECEIPT"` with SPIN_HOST and preview permission off. Use the dashboard argument and SHELL_HOST with Board preview enabled to test the actual return to Maestro Share. Restore the initial permission afterwards.

For a disposable loopback installation with SPIN_HOST configured, run `node boards/paired/invite.cjs /path/to/spin/legacy/receipt.json`. It closes the sender before applying a link in another window and checks that the winner came from the sent choices.

## Invite someone to play

Before a draw, Share wheel and Share slots open the original Maestro invitation. Anyone who gets the link can read the question and choices, edit their copy and play. Copy link, the QR code and Save Instagram Story all use the same address. A finished draw has its own result sheet. Private draw IDs cannot open a result on the public website.

The [recovery instructions](../../README.md#recover-a-private-build) set APP_COMPOSER to the exact revision that supplies the full artwork. The builder checks all 181 JPEGs against invitations.json. One is already in the private archive. To stay within the 1,024 file limit the build packs the smallest 135 verified WebP thumbnails into covers.js. No image is resized. The installed app reads those files locally.

For a private loopback install, set SPIN_HOST to a local test helper that opens the installed release, signs in locally and returns the Playwright page and frame as `{page,f}`. Use a full Maestro checkout with jsqr and pngjs installed for APP_COMPOSER and provide Playwright on NODE_PATH. Run from tools/five with the path to the installed Spin receipt.

```sh
node boards/paired/draft.cjs "$RECEIPT" chromium
node boards/paired/draft.cjs "$RECEIPT" webkit
node boards/paired/covers.cjs "$RECEIPT"
```

The tests check an edited invitation in a fresh public browser session, read the QR pixels from the dialog and PNG, and exercise the clipboard fallback. Only fictional inputs are used. Native sharing, physical camera scans, live result links and managed Team behaviour remain open in [#36](https://github.com/loftwah/mycelium/issues/36).

## Stopped draws

After **Abandon session**, choose **Share draw** and **Download draw record**. The record includes the seed, every choice and the history up to the stop. To check it, choose **Open result** in Spin. Compare the saved code with the code from before the draw. The stopped draw has no winner and cannot continue. A QR scan shows the code only.

## Finished results

The first sheet shares only the winner. **Posters, video and captions** opens the Maestro media controls. Check the names before sending a poster or a video. They can show every choice. The draw record contains the entire play history.

A private result has no public replay address. Its QR contains the draw code, which someone can compare with the code shown when the choices were locked. It cannot open a replay. The recipient can use Open result in the installed app to verify a completed record. Keep public result links and shared live draws open in [#36](https://github.com/loftwah/mycelium/issues/36).

For a preset invitation, **Save image** saves the original JPEG and keeps the draft open. If Spin says the Story is ready, choose **Save Instagram Story** again to save the prepared image.

Choose Prepare video and keep the tab open while Spin records. Save video downloads the finished recording. Closing the dialog discards the prepared copy. Draft invitations still point to the public editor.

Use the test setup above and a new private output directory. Keep the two recording runs separate so each browser can keep its tab active.

```sh
for engine in chromium webkit
do
  node boards/paired/result-test.cjs "$RECEIPT" "$engine" "$OUTPUT/$engine"
  node boards/paired/result-test.cjs "$RECEIPT" "$engine" "$OUTPUT/$engine-clip" video
  node boards/paired/result-test.cjs "$RECEIPT" "$engine" "$OUTPUT/$engine-invite" covers
  node boards/paired/result-test.cjs "$RECEIPT" "$engine" "$OUTPUT/$engine-empty" stop
  node boards/paired/result-test.cjs "$RECEIPT" "$engine" "$OUTPUT/$engine-partial" stop-round
  node boards/paired/result-test.cjs "$RECEIPT" "$engine" "$OUTPUT/$engine-motion" motion
done
node boards/paired/result-test.cjs "$RECEIPT" chromium "$OUTPUT/webkit-partial" reopen-stop
node boards/paired/result-test.cjs "$RECEIPT" webkit "$OUTPUT/chromium-empty" reopen-stop
node boards/paired/result-test.cjs "$RECEIPT" chromium "$OUTPUT/webkit" receive
node boards/paired/result-test.cjs "$RECEIPT" webkit "$OUTPUT/chromium" receive
```

The tests use fictional inputs. The covers run compares three saved JPEGs against the invitation hashes and checks that the draft survives. The motion run enables animation, plays the downloaded replay in both browsers with audio muted and checks the draw code at three points against the verified record. Listen to the audio separately. The clipboard test uses a browser stub. Test the actual clipboard and system share menu on devices before acceptance.

## Recovery and checks

The private recovery workflow builds this pair in `paired` and checks its standard projects in `standard-paired`. The existing five independent projects remain reproducible. To build only the pair from an already verified input, run these commands from tools/five. Use a fresh output directory.

```sh
node boards/build.mjs "$INPUT" "$OUTPUT/paired" paired
node catalogue/test.mjs "$OUTPUT/paired/share/backend" paired
node standard/build.mjs "$OUTPUT" --paired
```

For an isolated dashboard with a restored gallery, set SHELL_HOST to the local signed-in test helper exporting open(browser). It returns a Playwright page at the desktop with the launcher visible. The test checks the loopback origin. Do not supply production credentials.

```sh
node boards/paired/host.cjs chromium wheel 4
node boards/paired/host.cjs webkit slots 3
node boards/paired/host.cjs chromium slots 2 protect
node boards/paired/host.cjs webkit wheel 2
```

After revoking the isolated permission, run `node boards/paired/host.cjs chromium wheel 3 denied`. To check member recovery use the existing keeps/board-check.cjs procedure with CHECK_BOARD_PICTURES=1 and a reference-only mixed board. No build command installs an App or grants access.

## Hosted Team identities

[Hub assigns each hosted App its own ID](https://docs.fungi.computer/guides/ship-your-app#publish-for-a-hosted-team). The private pair uses different IDs. Without rebinding, Share could open the wrong Spin, and Spin would request the wrong Share permission.

After both Team projects have been registered, read their actual App IDs from the same Team and confirm which repository owns each one. Use a private JSON file outside the checkout with exactly two keys, `Spin` and `Share`, whose values are the assigned IDs. Do not include credentials. The tool checks the mapping format. It cannot confirm who owns a supplied ID.

With the verified paired and standard-paired directories from the commands above, run from tools/five

```sh
node --test standard/team-pair.test.mjs
node standard/build.mjs "$OUTPUT" --team-pair "$IDENTITIES_FILE"
```

The builder creates new local Git projects under team-paired. It leaves the pinned private pair intact. It verifies both releases, compares each backend digest and checks that every UI asset outside the bridge is unchanged. It requires the exact expected bridge edits and only the original boardPreview method on Share. Use the output only if both projects are present in the newly written verified.json. A test mapping is for local verification only.

This command never pushes, installs, grants access or publishes. For managed acceptance, inspect the built identities and call declaration in Hub, confirm the correct Team and repository revisions, then test each direction with the permission off, on and revoked. Check a fresh session and a changed board before accepting the result.

### Follow a saved draw

Use **Share live draw** on a saved, open series and **Watch a draw** on another screen. The [member guide](../../authority/README.md#watch-a-draw) covers expiry, privacy and revocation. The read-only code and the draw commitment serve different purposes. A commitment printed on a private poster lets you compare the result. It cannot open a session.

To show a QR, create a read-only code, then choose **Show QR**. The QR gives the same access as typing the code. Show it only to people who may see every choice. **Hide QR** removes it from the screen. **Revoke access** stops new reads. A photo can survive either action.

On the other device choose **Watch a draw → Scan QR** and take or choose a photo. Spin reads JPEG, PNG and WebP images up to 12 MiB on the device. Check who showed you the code before choosing **Open shared draw**. A poster QR only identifies a draw for comparison. It cannot grant access. A camera app outside Spin cannot open the private draw directly.

The paired build uses Maestro’s QR encoder and bundles jsQR 1.4.0 with its Apache 2.0 licence for local reading. The test passes a JPEG between two browser processes in memory. It checks a damaged photo, a comparison QR, manual entry, simulated page hiding and closing the dialog. It cannot verify a physical camera.

On a disposable loopback installation, set SPIN_HOST to the test adapter and run `node paired/watch.cjs /absolute/path/to/paired/spin/legacy/receipt.json` from the adapter’s working directory with the script path resolved. This creates fictional saved draws. It tests lock, refresh, revocation, rejoining, playback and export in Chromium and WebKit under the same host account.

## Open a link in Share

Paste the complete Maestro artwork or board address into the empty gallery search box. You can also select the whole search before pasting. Share keeps the previous filter. For a second way in, open **Board**, paste into **Open a Maestro artwork or board** and choose **Review link**.

An artwork opens in review without replacing your board. A link from the native share menu may carry a revision of the page details. Share checks the title, description and image address against its installed archive. A match cannot tell you whether the artwork is still published. Public board links show an ordered preview. Choose **Replace board** to accept that order. **Undo** brings the previous order back. The shortlist stays separate.

For the isolated recipient test, run `node boards/paired/recipient.cjs /path/to/paired/share/local.log` with SHARE_HOST pointing to the loopback adapter. It uses fresh sender and recipient contexts, keyboard activation and simulated clipboard, paste and native share events. It does not test a physical share sheet or direct launch from a managed Team URL.

## When a live original is withdrawn

A live original is visible to members of this installation. An owner can withdraw it from the live library. Previously downloaded files, screenshots and archive copies can still exist.

Share hides an open live preview when the browser reports that the page is hidden. On return it checks the record again. If the connection fails, **Check again** retries without losing the local selection. If the host confirms that the artwork is gone, Share removes its local card, pin and shortlist entry. The app checks access before adding a live pin or shortlist entry. Save image still checks the record and file parts separately. These checks do not continuously monitor an open page. Use **Refresh library** to update the full list.

For a disposable local owner account, run `node boards/paired/withdraw.cjs /path/to/paired/share/local.log` with SHARE_HOST pointing to the isolated adapter. The test creates and withdraws a fictional chart in each browser. It uses separate windows on one installation, simulated visibility changes, an interrupted lookup and a delayed response. It never uploads a personal file.

## Opening Share

Share opens on the Maestro gallery. A saved archive view can restore its filters and page. Uploading a private image opens the live library for the uploader. Other windows keep their own view.

**Tools** beside Shuffle takes you to the library, shortlist, board and account controls below the grid. **Back to artwork** focuses the first piece, or the search field when the results are empty. Next and Previous move focus to the new page. The Filters count includes project, category, orientation and tag.

Use a fresh account on the isolated installation described above. Run `node boards/paired/layout.cjs /path/to/paired/share/local.log` to check first-row placement against the December 30 Maestro measurements, image decoding, keyboard navigation, filter counts and clearing at desktop and phone widths. Set LAYOUT_PROOF to an existing private directory to capture screenshots. The withdrawal test checks that new windows keep the same first 24 titles and IDs during a private upload.

### Gallery cards

Use the bookmark on an archive piece to add it to the shortlist. For one to four public pieces the floating Shortlist button opens the board in selection order. Undo returns to the previous board. The separate comparison control pins two images. Live uploads have no public link or public board shortcut.

Copy link uses the public Maestro artwork address. If clipboard access fails, the card selects the address for manual copying. An address can outlive its public image.

Scroll near **More artwork** or activate it to append another batch. Keyboard activation focuses the first new piece. Next and Previous still move one page at a time. Keep view and Save view file store the most recent batch and its page history. Changing the search starts a new list.

Run `node boards/paired/cards.cjs /path/to/paired/share/local.log` on a fresh isolated test installation. The test simulates clipboard success and refusal, preserves the first batch during append, opens a board and restores page two from a captured view file. It also checks scroll loading and a new search.

## Saved artwork reviews

Open **Artwork review** in Share and expand **Clef review** to see the saved first-impression score, placement, suggested change and source revision. A missing review leaves the section out. The review comes from the public Maestro catalogue. Member feedback stays separate.

The paired build uses assessments.json. Its keys are the SHA-256 digests of whole catalogue records, including the artwork revision, thumbnail and review context. Changing a record invalidates the match. The browser uses the installed snapshot without calling an evaluation service.

From tools/five, compare the snapshot against the trusted original checkout and extracted five-client input. Use the same revision as the recovery workflow. To refresh after a reviewed source change, append --write and check the diff.

```sh
node boards/paired/assessments.mjs "$APP_COMPOSER" "$INPUT"
```

From the isolated trial directory, run the following with FIVE set to the absolute tools/five directory. It checks the installed digest, then compares two reviewed works and an unreviewed work against Maestro in Chromium and WebKit. It returns to the first work to check that changing the selection cleared the previous review.

```sh
node "$FIVE/standard/assessment-test.mjs" "$APP_COMPOSER" "$INPUT"
```

## Artwork links and formats

In **Artwork review**, choose the project, category or a tag to return to the gallery with that filter. The gallery includes current team tags. Remove a filter with its × button. **Source and project kits** opens the original destinations. The Spin kit appears only when the approved contributor list, images and ZIP match at build time.

**Available formats** shows the original labels and pixel dimensions for works with more than one file. The download links point to Maestro and carry the artwork revision. **Earlier versions** appears only when an artwork has accepted history entries. The frozen catalogue has none.

From tools/five, check the renderer against the original Share code. The history examples run in isolated browser pages. Nothing adds them to the catalogue.

```sh
node standard/artwork-history.mjs "$APP_COMPOSER" "$INPUT"
```

From the trial directory, check the installed release with keyboard and touch. The test blocks external requests. It compares destinations and leaves live downloads for a separate check.

```sh
node "$FIVE/standard/artwork-links.mjs" "$APP_COMPOSER" "$INPUT"
```

## Spin directory and examples

In the disposable standard installation, run `node "$S/spin-directory.mjs" "$APP_COMPOSER"` from the host directory with Maestro at 63098aa. The test checks the installed Spin digest, opens Triple spark and compares the directory against the original presets. It uses a pointer for the first preset and programmatic clicks for the remaining rapid selections. It checks all eight recorded winners before and after replay. A local best-of-three draw then checks that a directory choice, demo and Triple spark cannot change an unfinished series. Keep that test on an isolated installation.
