# Can the original open our work?

Use the pinned original projects in neighbouring directories. Run these tests on trusted local source and fictional fixtures. No deployment, account or API key is needed.

## Compare the modules

With Node 24.21, Python 3.9+ and the Launch Kit development dependencies installed, run from the Mycelium root.

```sh
python3 tools/round3/ports.py
```

Use `--repos` for the directory containing the three app-composer repositories. Use `--pngjs` for a separate installed pngjs 7.0.0 directory. The runner reads tests and fixtures from the pinned Git objects, mounts the Mycelium modules in temporary directories and fails when a checkout has moved. It excludes the original TypeScript distribution build and Cloudflare Worker configuration tests. Run those in the original projects.

| Original | What passed on Mycelium | Still to check |
|---|---|---|
| Migration Map fac6ffe | 15 tests including malformed CSV, ambiguous paths, loops, missing destinations, prior decisions, receipts and static rules | Public guide and demo links need connectivity. Test real assistive technology and WordPress import on a phone. |
| Launch Kit 7a7b619 | 23 tests including archive recovery, PNG opacity, colour palettes, alternate text and small icons | Exercise both ZIP formats, original artwork consent and recovery with an authorised phone user. The installed guide covers editing and export. The web edition retains its optional film and brand downloads. |
| Dock Drop 5ec6fd4 | 15 tests including partial landings, scoring, rescue rules and rejected remixes | Compare the original and installed touch timing, sound, keyboard and saved routes on the same device. |

## Compare Migration Map files in both directions

Build the original Migration Map and the Mycelium App. Install Playwright with Chromium and WebKit. In separate terminals from the Mycelium root, start the original distribution and the digest-checked preview.

```sh
python3 -m http.server 19635 --bind 127.0.0.1 --directory ../app-composer-migration-map/dist
```

```sh
(cd tools && python3 -c 'import preview; preview.serve(19636)')
```

Choose a new output directory and run the comparison. Stop both servers with Control-C afterwards.

```sh
python3 tools/round3/map_compare.py --playwright ../app-composer-migration-map/node_modules/playwright --output "$HOME/map-comparison"
```

The runner uses the original browser test at the pinned revision. It selects desktop Chromium at 1440 pixels and touch WebKit at 390 pixels. It saves all 21 downloads per browser and substitutes the other version’s saved Bulk and static plans on import. Each browser goes offline after opening the editor. The checks compare all bytes on the return trip, including review reports and receipt templates. An exact match verifies these fixtures. It cannot establish how a live redirect behaves.

The independent installed check used the private Oyster 0.25.0 release rel_9774f677d342. Its 42 outputs matched both the original and the local preview. The original reopened the installed Bulk and static plans. No rules were deployed. The local command does not exercise Oyster login, frame permissions or download prompts.

## Refresh a port

Compare the pin with upstream main first. Review changed tests, licences, fixtures and integration code. Preserve the local save bridge, agent methods and App identity. Bring over the relevant source changes and update the pin only after reviewing the diff. Rebuild both sides and run the comparisons again. Check new files and permissions before upgrading a private installation. Keep the previous package for rollback. Track outstanding comparisons in [#5](https://github.com/loftwah/mycelium/issues/5).
