# A synced file still takes up a saved slot

Local review only. Nothing was submitted or installed on a Team.

A member who saves a 129th distinct file in Inkcap sees “Discard a saved file before adding another.” This happens even if all 128 earlier changes reached Git. Closing the tab or reloading from disk leaves the count unchanged. A person with a clean file has no obvious way to act on that message.

## Evidence

Bonsai 0.29.12 counts every nonempty body in its member lane. FileEdits.settle retains the synced body. FileEdits.discard clears that body while preserving the revision for future saves. Inkcap 0.29.10 calls discard when adopting the Git version during conflict resolution. Public repository issue and PR searches for saved files, quota and discard did not surface a matching fix. The deployed versions remain unknown.

The proposed Free saved slot action asks before releasing one file. It checks the current repository tab, saved revision, pending state, editor state, Git blob presence and text. A changed revision is refused at the server. The action uses existing member permissions. No automatic eviction, new role, Git write or batch deletion. Reload can still label a released revision synced. Trying again reports that the slot is already free.

## Reproduce locally

Use clean disposable checkouts of fungi-computer/inkcap and fungi-computer/bonsai at the two revisions in this folder. Set REVIEW to this directory and BONSAI to the second checkout. Run from the Inkcap root with Node 24.21, pnpm 11.25 and Python 3.

```sh
git apply --check "$REVIEW/inkcap.patch"
git apply "$REVIEW/inkcap.patch"
cp "$REVIEW"/{integration.test.ts,integration.mjs,local.json,local.mjs,extract.py} .
pnpm install --ignore-scripts --frozen-lockfile
python3 extract.py "$BONSAI/backend/file-edits.ts"
node_modules/.bin/tsc -p local.json
node_modules/.bin/vitest run --config local.mjs
node_modules/.bin/vitest run --config integration.mjs
node_modules/.bin/vite build
```

Sixteen adapter tests and one integration test passed. The latter uses the original FileEdits class, an in-memory SQLite database and a simulated member transport. File 129 failed, one release allowed it, file 130 failed again. The revision survived and another member retained their copy. The adapter tests cover changed files, an edit during the read and a server conflict.

The scoped type check and browser bundle build passed. The public checkout lacks the parent workbench module and shared Vitest config for the full upstream suite.

## Test Save As through the editor

Use the same disposable checkout. Point PLAYWRIGHT_MODULE at a local Playwright package with Chromium and WebKit installed. The script serves the test build only on loopback. Keep port 19791 free.

```sh
cp "$REVIEW"/{slot.config.mjs,slot.html,slot.tsx,browser.ts,run-ui.sh} .
bash run-ui.sh
```

[Six runs](browser.log) at 320, 390 and 1150 pixels used the Inkcap repository editor with the public workbench fixture. File reads, writes and releases went to the SQLite adapter through Playwright. Git content, settlement and member identities were simulated. The generic save failure in the first run became a recovery instruction when the existing refusal text was recognised. Only the exact known error is translated. A typed quota result would be preferable if the host changes the wording.

Try Save As with a full lane. Cancel the failed save. Choose Free saved slot on a clean file. Cancel and Escape must leave the row intact. Changing Git text before confirmation must also retain it. With matching content, confirm once. Retry the identical save and verify the newly committed text, original file, original revision baseline and second member’s row. [Narrow screen](slot-webkit320.png) · [Desktop](slot-chromium1150.png).

The tests use local mocks for transport and a synthetic error envelope. A hosted Team may wrap refusals differently. Before submitting a change, check real Git, a second member, a physical device and the host permission prompt in a disposable environment. Nothing was submitted.
