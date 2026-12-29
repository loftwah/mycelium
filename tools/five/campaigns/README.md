# Check a Share campaign

Open **Campaigns** and choose **Pick a film after the build**. Choose Bluesky. Copy the last line of the draft into Check a link. The short link should match. Switch to Group chat and try the same line. The channel has changed, so the link should fail. Save the new draft with its alt text and keep the link record. No post is sent.

Expand QR codes to download a slide and a handout separately. Preserve the white border. Scan your finished work and check the destination before distribution.

This is a private copy of six Maestro campaign kits at app-composer 63098aa11c44a7efcf827f570114a760396b003e. The initial four original modules are share-campaigns.ts, campaign-links.ts, share-text.ts and qr-code.ts. The adapter uses the archive's revision function and verifies the local thumbnail. The panel works from the installed catalogue. Its link check matches either the registered short or direct link exactly after trimming surrounding whitespace. Pasted links stay in the app. It cannot detect a newer publication, a withdrawn public file or an expired permission. Recheck the source on Maestro. The thumbnails serve as previews only.

## Reproduce

Use the parent recovery procedure for the sheets edition. In a separate test workspace install Playwright, jsqr and pngjs and make them available through NODE_PATH. Set SHARE_HOST to the absolute path of a private adapter as described in ../sheets/README.md. Use Node 24. From this directory, with a fresh public directory and the active release ID in RUN/share/local.log, run the following.

    mkdir public
    node compare.mjs INPUT/list.json
    node test.cjs RUN local
    node editor.cjs RUN local
    node decode.cjs RUN/local-chromium RUN/local-webkit
    node website.mjs RUN/local-chromium RUN/local-webkit

The comparison reads the public campaign APIs and observes redirects without following them. The website check compares the downloads with the production pages, including the QR SVG files. A changed campaign calls for review. Keep the evidence separate from the reviewed client input. On an authorised installation repeat with remote in place of local. The remote test skips fault injection. To avoid overlapping saves allow time between downloads. Check Downloads before retrying a missing file. The browser comparison cannot prove physical scanning or user acceptance.

## Edit a draft and review it later

Edit the caption and switch channels. Your changes stay with that placement until you reload or leave Share. Restore original resets just that caption. The saved TXT includes the edit. Link records remain the published template. An empty caption or an overlong Bluesky draft disables copying and saving.

Open Remind me to review. Choose a future local time. Save and import the ICS file yourself. By default the reminder leaves out your edits. Include text only if everyone with calendar access may see it. Share never writes to your calendar.

Under X, try Review for X with the CSV template. Enter whole counts and UTC dates for this exact link. Missing observations stay unknown. A second file replaces the first. No analytics leave this panel. The cost example is a calculation only. Check scheduled posts after a timeout. No external post, automated retry or charge occurs.

The X review, campaign reminder and calendar-day modules come from the same source revision. The small share-calendar adapter retains only the original timestamp, folding and text escape functions plus the wall clock export. The editor test uses fictional aggregate counts and compares reminder contents with and without explicit inclusion. Test live source changes separately.

## Take an X draft to another browser

Choose a campaign and X. Save the original image and alt text separately. The six originals matched the published Maestro downloads for these revisions at capture. The build checks the file list, size and SHA-256. Share checks the installed artwork revision and original digest before saving. Confirm current rights and availability in Maestro.

Edit the caption. Save a draft file under Review for X. This plain JSON includes your text, the campaign details and your posting note. Keep it private. In another browser choose the same campaign and X, load the file, review it and apply. A different revision lets you recover the old caption as text. The installed frame can deny tab storage. Use the file before reloading.

The original share-x-handoff.ts builds the review URL locally. Opening that URL yourself sends your text to X. Add the artwork and alt text yourself. A posting note records what you say happened. It cannot verify publication. After a timeout check X before trying again.

Run handoff.cjs with SHARE_HOST pointing at a trusted installer test adapter exporting open(browser, releaseId), NODE_PATH pointing at Playwright dependencies, and arguments for the evidence directory and local or remote. The adapter must return page and f for the installed frame. The test reads share/local.log for the release, downloads six files and their descriptions in each browser and checks recovery across contexts. Only local runs intercept a damaged image.

## Find campaign originals in Archive

Choose Archive and With originals. There are 27 originals in this private installation. Search File details only for it-kept-working. Open the artwork and choose Save image. Check for the 1600 × 900 PNG. Campaigns uses the same file. Contact sheets use the separately verified JPEG preview for this item. The other five use the same image for both purposes.

The build checks the file, artwork digest and revision against the original catalogue. It attaches local paths after the archive has been verified. Existing board, shortlist and catalogue IDs remain stable. Run gallery.cjs with the same host adapter as handoff.cjs. Only local tests intercept image requests. These checks cover the installed snapshot. Recheck rights and availability in Maestro before publishing.
