# Prepare a Spin and Share update offline

Work from this directory with the dependencies in [Recovery](RECOVERY.md) and Node 24.21.0. Run `node --test team-pair.test.mjs pair-history.test.mjs` to exercise the workflow on small local repositories.

Keep the Team ID file, source projects, bundles and receipts in private storage outside this checkout. The ID file has the same Spin and Share keys as the input to `build.mjs --team-pair`. It needs no credentials.

## Prepare the inputs

- Set `CURRENT` to the directory containing the last confirmed Spin and Share repositories and their trusted `verified.json`. Both checkouts need clean, complete local main branches.
- Set `SPIN_BASE` and `SHARE_BASE` to the two full main commit IDs from an independent check of the intended destinations. The helper compares them to CURRENT. It cannot check a remote.
- Set `AUDITED` to the `team-paired` directory from the audited build. Keep the original build receipt with its projects. The helper trusts that receipt for release digests and checks the named Git objects, package identities and bridge targets. It does not build releases.
- Set `IDS` to the private ID file and `NEXT` to a new directory name under an existing private folder.

Run this for a routine update.

```sh
node pair-history.mjs advance "$IDS" "$CURRENT" "$AUDITED" "$NEXT" "$SPIN_BASE" "$SHARE_BASE"
```

For the first transition from the isolated pair, use `link` in place of `advance`. Only that operation accepts the isolated identities in CURRENT. The target must already have both Team identities.

The helper takes each target tree directly from Git. Each changed project gets one commit whose sole parent is the expected base. An unchanged peer keeps its tip. The helper restores each main-only bundle, checks its history and exact tree, runs strict Git integrity checks and writes both projects, both bundles and one receipt together. The receipt preserves the builder’s captured revision and records the new project commit separately.

## Restore a previous tree

Use the current confirmed pair for CURRENT and refresh both base IDs. Set PREVIOUS to a retained earlier output containing the same Team identities and its trusted receipt. Choose a fresh RESTORED directory name.

```sh
node pair-history.mjs rollback "$IDS" "$CURRENT" "$PREVIOUS" "$RESTORED" "$SPIN_BASE" "$SHARE_BASE"
```

Rollback requires an ancestor for each project. It commits the earlier tree on top of the current tip. Keep both sets until the restored release and member data have been checked.

Review the receipt and compare each changed project with its parent using `git diff HEAD^ HEAD` in the restored checkout. Recheck both destination tips before any authorised transfer. If either moved, prepare a new pair from the confirmed history. Packaging leaves the remote repositories, installations and member data untouched.
