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
