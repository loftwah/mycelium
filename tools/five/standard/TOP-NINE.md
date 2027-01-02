# Check Your Top Nine downloads in WebKit

This checks the ranked text board in `top-nine/` for [issue 8](https://github.com/loftwah/mycelium/issues/8). Keep this disposable trial separate from the five-project recovery host and the photo grid project.

Use Node 24.21.0 and a private temporary directory. Set `S` to this directory of scripts. Install the locked dependencies here as described in [Recovery](RECOVERY.md). Supply Playwright through `NODE_PATH` and install its WebKit browser. Set `TEST_WEBKIT_PATH` only if the executable lives elsewhere.

Build the ranked board with `npm ci` and `npm run build` inside `top-nine/`. Set `NEW` to the absolute path of the resulting dist directory. Build 0.2.3 separately from commit 6172e86 and point `OLD` to that output. Keep the complete release directories, including artifacts.

Use Tourtois and Oyster at the same version. The installer recognises the official Tourtois 0.105.0 and 0.112.3 releases. Verify the SHA-256 of the downloaded tourtois.release.tgz before unpacking into `DESKTOP`.

| Paired version | Archive SHA-256 |
| --- | --- |
| [0.105.0](https://github.com/fungi-computer/tourtois/releases/tag/v0.105.0) | `5a8b9040706ea1e42165206ecb21be45c2fa6951e64c0f3f7ad4887721af6ec2` |
| [0.112.3](https://github.com/fungi-computer/tourtois/releases/tag/v0.112.3) | `9eb9171d0acbbe1827ba6f872a05dbd1a5d6a591cc17e0efdb4461b8d37d9b5d` |

The lockfile supplies Oyster 0.105.0. For 0.112.3, copy start-recovery.sh, trial-host.mjs and both top-nine scripts to a separate private directory. Install `@fungi.computer/oyster@0.112.3` and `create-fungi-app@0.0.479` there and set `S` to that copy. Keep the worker, browser and installer on the same loopback port.

In a new, empty working directory run `bash "$S/start-recovery.sh"`. In a second terminal in that same working directory, run the following commands for the fresh trial.

```sh
set -e
node "$S/top-nine-install.mjs" "$DESKTOP"
node "$S/top-nine-install.mjs" "$NEW"
node "$S/top-nine-downloads.mjs" "$NEW/release.json" fresh
```

Stop the worker. Start another clean worker in a different empty directory for the upgrade trial. Run the following in that directory. Each replacement must preserve the installation instance.

```sh
set -e
node "$S/top-nine-install.mjs" "$DESKTOP"
node "$S/top-nine-install.mjs" "$OLD"
node "$S/top-nine-install.mjs" "$NEW"
node "$S/top-nine-downloads.mjs" "$NEW/release.json" upgrade
node "$S/top-nine-install.mjs" "$OLD"
node "$S/top-nine-downloads.mjs" "$OLD/release.json" rollback
node "$S/top-nine-install.mjs" "$NEW"
node "$S/top-nine-downloads.mjs" "$NEW/release.json" restore
```

WebKit runs at 390 × 844 with touch enabled. Click, tap and Enter each save a reordered JSON board and a changed PNG twice, once with visible controls and once after scrolling. Each board must reopen with its order and description intact. Each 1800 × 2100 PNG must match the edited canvas byte for byte.

On both paired versions Cancel returned `denied`. An immediate retry returned `no-user-gesture` even with active user input. Save the picture by hand or wait six seconds and retry. The retry can download directly. Check the file before pressing Save again. The current test expects 13 files including that retry. The rollback test checks the 12 normal downloads because 0.2.3 leaves the previous status in place until Oyster responds.

Keep the local worker directory private. It contains the trial key. These tests use sample entries and emulated touch. Managed installation, owner acceptance and physical-device checks remain separate.
