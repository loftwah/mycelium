# Restore the five projects

Use the matching revision of this private repository and a trusted recovery directory containing verified.json and the five Git bundles. Keep the directory outside this checkout. The paired Spin and Share builds belong together.

With Git and Node 24.21.0, run these commands from tools/five/standard.

```sh
npm ci --ignore-scripts --include=dev --no-fund
node restore.mjs /absolute/path/to/current
```

The check compares all five bundle hashes with recovery.json before cloning anything. It rebuilds one temporary clone at a time, checks the app identity, source revision, artifact digest and every release object, then removes that temporary clone. The original bundles remain in place. Review the printed permissions before installing anything. The identities here belong to the isolated installation.

For a second-machine check, run **Recover five private clients** on the same revision in GitHub Actions. It uses the private source archive and pinned artwork. The final step compares the reconstructed Git commits and Fungi artifacts with the same recovery record. Git bundle compression can differ between machines. The Fungi builder captures a separate source revision, so compare it to capturedRevision and the project commit to projectCommit. A new release ID alone does not establish a content change.

After a source change, regenerate the affected bundles from the standard builder and check their Git history and files against the built projects. Update recovery.json from the resulting five-project verified.json and repeat both checks. Preserve the previous set for rollback. Neither check backs up member data or proves an installation on a hosted Team.

## Test the saved examples on a clean host

This procedure uses the pinned Oyster 0.105.0 trial worker on 127.0.0.1 port 19633. Keep the temporary directory private. It contains a local owner key and test records. The scripts refuse a different origin. Run only on a disposable host.

Start in tools/five/standard after installing dependencies as above. Use Playwright with its Chromium and WebKit browsers installed. If Playwright lives outside this repository, set NODE_PATH to the node_modules directory that contains it. Set BUILD to the absolute directory containing the standard and standard-paired outputs from build.mjs. Set OLD to the previous Linkarooie dist directory built at 7a3e762, with artifact digest starting bc53e06d. The test verifies the full digest.

```sh
S="$PWD"
WORK=$(mktemp -d)
cd "$WORK"
mkdir releases
ln -s "$S/../examples" input
for app in Spin Share
do
  ln -s "$BUILD/standard-paired/$app/dist" "releases/$app"
done
for app in Linkarooie LDraw Paperwork
do
  ln -s "$BUILD/standard/$app/dist" "releases/$app"
done
printf 'Test directory %s\n' "$WORK"
bash "$S/start-recovery.sh"
```

Leave that terminal running. In a second terminal set S, WORK and OLD to the same absolute paths. Wait for worker.log to report that port 19633 is ready. Run the commands in order. Stop if a check fails.

```sh
cd "$WORK"
node "$S/profile-recovery.mjs" "$OLD" releases/Linkarooie &&
node "$S/install-five.mjs" &&
node "$S/saved-examples.mjs" &&
node "$S/drawing-confirm.mjs"
```

Run the LDraw check only in this disposable account. It refuses to start with an existing draft or pending upload. Chromium and WebKit open a small drawing and a larger copy with extra data. The check interrupts the save and read, then drops a successful reply. It verifies the previous drawing, simulates another editor saving a different version, checks for a conflict and removes its test drafts.

The first test saves a fictional profile and interrupts the client after one successful artifact upload, before admission. It reads the draft and published view from fresh browser contexts, upgrades, rolls back, reapplies the update and clears the fixture. It does not simulate power loss during database migration. The two releases share a backend.

The second test verifies the five releases, installs missing apps and checks the approved operations. The third opens each named app directly in Chromium and compares the saved examples with their expected results. Keep the checks directory and test output private. Stop the worker with Control-C in the first terminal. A passing run covers these five examples on a single host. Managed Team navigation, other users and physical devices need separate checks.

## Reopen an account wheel

Run `node "$S/wheel-picker.mjs"` from WORK on the disposable host with room for one fictional wheel. Chromium saves a private copy from Saved wheels. This shortcut always leaves out area and preferences, even if both options are checked in My Oyster wheels. WebKit previews the copy, replaces a draft and undoes the replacement. Chromium removes the test copy. WebKit must refuse the stale selection and keep the draft intact.

## Interrupt the first SP-16 account save

Run `node "$S/beat-copy.mjs"` from WORK after installing the five apps on a disposable host. Use an account with no previous SP-16 writes. The test requires a zero library revision. It keeps two fictional named beats in this test account. To repeat the test, start with a fresh recovery directory.

Chromium saves two named beats to the tab and starts the account copy. The test interrupts writes after the first record and prevents the cleanup request from reaching the host. WebKit opens the same account to check that saving is off and the first beat is absent. Chromium retries from the unchanged tab, changes the bar count and waits for confirmation from Save current project now. A fresh WebKit session must list both names and restore the new bar count. The two browsers share one account. The test cannot prove device storage or independent member access.

Run `node "$S/../instruments/library.test.mjs"` for the separate SQLite checks, including interrupted sample parts, lost confirmation, a concurrent save, paused records, cleanup, different members and the 32 MiB limit.

## Restore campaign downloads in Share

Run the five installation checks first. Keep the same disposable host running. To restart it after stopping, use `bash "$S/start-recovery.sh" --resume` from WORK. Wait for a fresh ready message in worker.log. This uses the existing local test key and records. Starting without the flag requires a new directory.

Set APP_COMPOSER to the matching Maestro checkout with public/campaign and CATALOGUE to the absolute path of list.json from [Share recovery](../share/recover-assets.py). The trial checks the catalogue digest, file sizes, whole-file hashes and part hashes before opening the app. A changed catalogue requires review for withdrawn work. Do not install a historical snapshot in a live Team on this basis.

```sh
cd "$WORK"
export APP_COMPOSER CATALOGUE
mkdir -p share
RID=$(node -p 'require("./releases/Share/release.json").releaseId')
node -e 'console.log(JSON.stringify({active:process.argv[1]}))' "$RID" > share/local.log
node "$S/../catalogue/restore.cjs" trial "$RID" restore &&
node "$S/../catalogue/restore.cjs" trial "$RID" verify &&
node "$S/../catalogue/formats.cjs" "$WORK" trial
```

Expect 166 additional originals and 113 alternate files. Verify reads all 106,167,396 bytes back through Share. After a restart repeat the commands. A complete restore writes zero bytes and verification still reads all 279 files. The download check switches formats, simulates a corrupt response and compares three alternate downloads and two restored originals per browser. Chromium uses a mouse. WebKit uses emulated touch at 390 pixels wide and confirms the requested filename in the host prompt. Neither browser proves physical device support.

This procedure covers the campaign files. The Woodhouse previews below have their own recovery process. They cannot replace full-resolution downloads.

## Verify installed Woodhouse originals

Use the same disposable local worker after installing all five projects. Set FIXTURES to the private directory containing the three approved PNG originals and their Maestro reference ZIPs described under [Post kits](../catalogue/detail/README.md#post-kits). Keep the test directory outside the checkout.

```sh
cd "$WORK"
node "$S/originals.mjs" "$FIXTURES"
```

Start with no installed originals for the interruption check. The script rejects an altered file, interrupts the first transfer and checks that its incomplete record cannot be read. It then restores the three matching originals. Fresh Chromium and WebKit sessions download the originals and post kits without choosing any files. The comparison checks the exact artwork, caption and metadata. The installed snapshot has its own provenance note.

Stop the worker, restart with `bash "$S/start-recovery.sh" --resume` and run `node "$S/originals.mjs" "$FIXTURES" --read-only` to repeat downloads without restoring. These sessions share one test owner. The backend tests use separate member and owner identities. A real second member still needs to verify the managed installation.

## Repair one unavailable board preview

Use the disposable worker after installing all five projects and before installing any Woodhouse previews. Set CATALOGUE to the verified list.json and CACHE to the matching thumbnail cache. The packer can fetch missing public files. Review catalogue changes and withdrawals first.

```sh
cd "$WORK"
node "$S/../catalogue/preview-pack.mjs" "$CATALOGUE" "$CACHE" "$WORK/two.share-previews" woodhouse-art-1326 woodhouse-art-1320 &&
node "$S/preview-repair.mjs" "$WORK/two.share-previews"
```

The test edits a draft and checks a missing pick through the navigation receiver and pasted link. It simulates a separate permission refusal. The owner selects a two-image pack in Share, restores just the requested ID and verifies that Spin can review the same invitation in Chromium and WebKit. It also checks invalid input, a failed read, repair of a complete entry and resuming the ordinary restore. Both test previews remain installed. Continue with the full pack below.

See the [owner instructions](../catalogue/README.md#repair-the-picture-named-by-spin). These tests use the same disposable owner account. Check independent member access, physical devices and the actual Team separately.

## Restore the pictures used by Spin and Share

The five app projects do not contain every gallery image. A clean Share installation can open a saved shortlist while a board containing a Woodhouse picture fails in Spin. Verify the image data before handing the installation to a member.

Run the previous five checks first. From WORK, set PACK to the absolute path of the verified .share-previews pack built with [the gallery packer](../catalogue/README.md). Use the same isolated host. Allow room for the unpacked files, database and temporary logs.

```sh
mkdir -p share
node -e 'console.log(JSON.stringify({active:require("./releases/Share/release.json").releaseId}))' > share/local.log
SHARE_HOST="$S/preview-host.cjs" node "$S/../catalogue/preview-restore.cjs" "$WORK" "$PACK"
node "$S/verify-previews.mjs"
```

The importer tests interruption and resume when at least 101 previews are missing. It uses the file chooser and checks the signed-in owner. If space runs low during the import, keep the same app state and repeat the import after making room. The readback test checks every returned part and complete file against the pinned hashes. A count alone cannot catch a damaged file. Full originals and alternate formats have their own recovery procedures.

## Check the desktop handoff

For this local test use the [official Tourtois 0.105.0 release](https://github.com/fungi-computer/tourtois/releases/tag/v0.105.0) paired with Oyster 0.105.0. The installer checks its source commit and release digest. The trial desktop uses team.shell and app.storage on loopback only.

```sh
gh release download v0.105.0 -R fungi-computer/tourtois -p tourtois.release.tgz
echo '5a8b9040706ea1e42165206ecb21be45c2fa6951e64c0f3f7ad4887721af6ec2  tourtois.release.tgz' | shasum -a 256 -c - &&
mkdir desktop && tar -xzf tourtois.release.tgz -C desktop &&
node "$S/install-desktop.mjs" desktop
SHELL_HOST="$S/desktop.cjs" node "$S/../boards/paired/board-invite.cjs" releases/Spin/release.json dashboard
node "$S/desktop-link.mjs"
```

Check each result separately. The board test uses a Share invitation in Spin, plays the draw and returns to Share. Chromium clicks and WebKit uses emulated touch. The last command tests opening a specific artwork from the browser address. It currently fails on the stock desktop. Keep [the launch issue](https://github.com/loftwah/mycelium/issues/41#issuecomment-8215547762) open even when the invitation test passes.

## Test Share and Linkarooie sign-in on a separate worker

Stop the stock worker after the desktop test. Keep the disposable directory and its local test records. In the first terminal run the following from that directory.

```sh
cd "$WORK"
bash "$S/handoff/run-trial.sh"
```

Wait for the printed log to report port 19633 ready. Use the same second terminal as before.

```sh
cd "$WORK"
node --test "$S/handoff/test.mjs" &&
node "$S/desktop-link.mjs" &&
node "$S/handoff/signed-out.mjs" &&
node "$S/handoff/profile.mjs" &&
node "$S/handoff/browser.mjs" &&
SHELL_HOST="$S/desktop.cjs" node "$S/../boards/paired/board-invite.cjs" releases/Spin/release.json dashboard
```

### Sending a Linkarooie profile

The ordinary release leaves outgoing profile links off. Stock Oyster lost the handle during sign-in. Before configuring a destination, verify the desktop route on the target host with the same registered Linkarooie ID and an independent recipient. Use only an operator-controlled address. The build checks the address format. It cannot establish who operates the destination or whether the desktop will open a profile.

For the separate patched loopback test, use the same private input directory as the five-app build. Set ROUTED to a new directory. Keep this build off the Team. It contains a loopback address.

```sh
node "$S/../profiles/build.mjs" "$INPUT" "$ROUTED" --desktop http://127.0.0.1:19633/apps/tourtois/
```

On the disposable host only, install the resulting modern/dist on the existing maestro-profile instance. Check the release digest against modern/receipt.json and confirm the instance and grants stayed the same. From WORK run the following command.

```sh
node "$S/handoff/profile.mjs" "$ROUTED/modern/receipt.json"
```

The test intercepts browser clipboard and native share calls. No external share is sent. It checks cancellation, refusal, manual selection and the captured payload. Chromium copies through Oyster. WebKit uses touch and keyboard with clipboard access denied. Fresh contexts open the resulting link after an edit and withdrawal. Restore the ordinary Linkarooie release on the same instance and repeat the command without the receipt to check that the unconfigured build offers no outgoing link.

Stop the trial with Ctrl-C. Keep the directory private. From WORK, run `bash "$S/start-recovery.sh" --resume` to return to the stock worker.

Run the profile test only on an empty disposable member account. It saves a fictional profile with published, draft and hidden cards. Chromium and WebKit follow the same address through sign-in before and after a published edit and again after withdrawal. The test clears its own profile and checks that the account is empty. These are fresh browser sessions with the same local account. Managed sign-in, a separate visitor account and outgoing profile links still need verification.

The trial uses the Share and Linkarooie IDs from recovery.json. Only Linkarooie accepts a profile handle. Only Share accepts artwork and board selections. A desktop link can select one artwork or two to four distinct board entries in order. If the visitor needs to sign in, the trial carries those public identifiers through the local login form. It accepts no caller-supplied redirect destination. The desktop consumes the selection once. Ordinary sign-in and the Spin return should still work.

prepare.mjs verifies the pinned Oyster worker digest and both insertion points before writing a separate worker. It also emits a source patch. To check the patch against Oyster revision d3cdd166682b6f9767653901b42fa3b32bcf61c6, run `git apply --check /absolute/path/to/oyster.patch` in that checkout. The browser tests exercise the modified prebuilt worker. A source build and managed Team installation still need separate verification. This trial leaves the five releases and the installed Oyster package unchanged.
