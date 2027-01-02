# Compare Paperwork with the original

Open a fictional form and type a name. Choose **Apps** or use **Ctrl/⌘ K**. On a narrow screen open **More** first. Search for LDraw and switch to **All**. The editor, examples and guide have separate links. Each site opens in a new tab so the form stays open.

## Rebuild the menu

The original snapshot contained the Apps button and menu but omitted the script tag. The build restores the tag and updates the bundled controller to [Paperwork 804cbede](https://github.com/loftwah/app-composer-paperwork/tree/804cbede68ce9a21d41fff03abe3184ecb5ddd8c/public/brand) with a local patch and the original Maestro icon. Keep the [MIT licence](launcher-LICENSE.txt). Run the [five-client build](../README.md#recover-a-private-build) with the patch command available. The build verifies the input, patched script and icon before adapting the links. The editor still uses the c8a652d snapshot and requests no grants.

Use [launcher-check.cjs](launcher-check.cjs) on a fresh, disposable loopback Oyster instance. Pass a fresh Playwright page and its installed app frame, the original fictional fixture directory, a private screenshot path and a touch flag. Use a touch-enabled context for the narrow layouts. The check intercepts the external destination before it reaches the site. It verifies the target address, absence of a referrer, keyboard navigation, focus return and the unchanged draft. Close the whole browser context after each trial.

```js
await require("./launcher-check.cjs")({ page, frame, fixtureDirectory, output, touch });
```

## Compare completed files

Run [the mixed form workflow](../README.md#check-every-page-of-the-mixed-form) in the same browser at the same dimensions on both versions. Use a new output directory for each run. Keep the installed frame and release ID for Oyster. For the original, serve a clean Paperwork build on 127.0.0.1 at the root, load it in a fresh page and pass its full Git revision as releaseId.

```js
await require("./workflow.cjs")({
  page, frame: page.mainFrame(), fixtureDirectory, output, releaseId, original: true
});
```

Both trials disconnect after opening the form. Record any failure to reopen the download. If the original needs its PDF worker again, repeat in a fresh session with reconnectOriginal set to true. That option restores the connection only on the original, after the download. Keep the offline result separately.

Inspect both files with the original verifier and check.py. Then use pypdf and Poppler to compare all four pages within the same browser and rendering environment.

```sh
python3 check.py "$FIXTURE_DIRECTORY" "$ORIGINAL/mixed.pdf" "$INSTALLED/mixed.pdf"
python3 compare-pages.py "$ORIGINAL/mixed.pdf" "$INSTALLED/mixed.pdf"
```

A match covers these rendered edits. Test native printing, physical touch, screen readers, the live Team and another operator separately under [#39](https://github.com/loftwah/mycelium/issues/39).
