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
node "$S/saved-examples.mjs"
```

The first test saves a fictional profile and interrupts the client after one successful artifact upload, before admission. It reads the draft and published view from fresh browser contexts, upgrades, rolls back, reapplies the update and clears the fixture. It does not simulate power loss during database migration. The two releases share a backend.

The second test verifies the five releases, installs missing apps and checks the approved operations. The third opens each named app directly in Chromium and compares the saved examples with their expected results. Keep the checks directory and test output private. Stop the worker with Control-C in the first terminal. A passing run covers these five examples on a single host. Managed Team navigation, other users and physical devices need separate checks.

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
