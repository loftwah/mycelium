# Rebuild private 3.6.1

Choose **Rebuild private Oyster packages** in Actions and run it on main. The job reads the four ZIPs from the private release with a read-only repository token confined to the download step. It needs no Oyster login. A change to this check in a same-repository pull request also runs the comparison.

For a local run use Node 24.21.0, npm 11.19.0, Git, tar and Python 3. Leave room for two concurrent SDK builds. From the repository root run the following commands.

```sh
archives="$(mktemp -d)"
gh release download private-3.6.1 --repo loftwah/mycelium --pattern '*.zip' --dir "$archives"
python3 tools/rebuild/verify.py "$archives"
```

Append one or more directory names such as spin-draw or stage-relay for a smaller test. The default builds every app and the remix for each host. It verifies the ZIPs against the checked-in hashes, checks every recorded release and asset, builds from the downloaded source, then compares application identity, declarations, backend digest and the browser manifest with all asset digests. Release IDs, Git provenance and storage handles can change. A matching build does not establish that someone else can install or use it.

Review npm audit for each distinct dependency tree. The job fails on audit errors and differences. If a package changes, review its sources and receipts before changing the version and checksums together. Keep the remix source separate from the collection.
