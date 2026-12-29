# Check a Share campaign

Open **Campaigns** and choose **Pick a film after the build**. Choose Bluesky. Copy the last line of the draft into Check a link. The short link should match. Switch to Group chat and try the same line. The channel has changed, so the link should fail. Save the new draft with its alt text and keep the link record. No post is sent.

Expand QR codes to download a slide and a handout separately. Preserve the white border. Scan your finished work and check the destination before distribution.

This is a private copy of six Maestro campaign kits at app-composer 63098aa11c44a7efcf827f570114a760396b003e. The four original modules are share-campaigns.ts, campaign-links.ts, share-text.ts and qr-code.ts. The adapter uses the archive's revision function and verifies the local thumbnail. The panel works from the installed catalogue. Its link check compares the selected draft exactly after trimming surrounding whitespace. Pasted links stay in the app. It cannot detect a newer publication, a withdrawn public file or an expired permission. Recheck the source on Maestro. The thumbnails serve as previews only.

## Reproduce

Use the parent recovery procedure for the sheets edition. In a separate test workspace install Playwright, jsqr and pngjs and make them available through NODE_PATH. Set SHARE_HOST to the absolute path of a private adapter as described in ../sheets/README.md. Use Node 24. From this directory, with a fresh public directory and the active release ID in RUN/share/local.log, run the following.

    mkdir public
    node compare.mjs INPUT/list.json
    node test.cjs RUN local
    node decode.cjs RUN/local-chromium RUN/local-webkit
    node website.mjs RUN/local-chromium RUN/local-webkit

The comparison reads the public campaign APIs and observes redirects without following them. The website check compares the downloads with the production pages, including the QR SVG files. A changed campaign calls for review. Keep the evidence separate from the reviewed client input. On an authorised installation repeat with remote in place of local. The remote test skips fault injection. To avoid overlapping saves allow time between downloads. Check Downloads before retrying a missing file. The browser comparison cannot prove physical scanning or user acceptance.
