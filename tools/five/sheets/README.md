# Download a Share contact sheet

Open Share → Archive. Select Originals and shortlist one to four posters. Open Board, check the order and choose Download contact sheet. The ZIP contains a JPEG, credits.txt and provenance.json. The artwork comes from the installed archive. Check current availability and permission in Maestro before you distribute a copy.

If any preview is missing, the whole export stays disabled. Copy the board link to try all the picks together on Maestro. Private uploads and named list details stay out of the ZIP.

## Hosted package bounds

The sheets build packs the generated archive Map data into `archive-data.packed.mjs` (gzip + base64) and uses the lazy runtime in `compact/`. This keeps the backend artifact under Hub's candidate size limit (about 0.9 MB instead of 2.8–3.0 MB) while preserving the same API declaration and archive/reaction/curation tests. Allowed part verification compares 16-byte SHA-256 prefixes. The gzip header's OS byte is fixed to 255 so macOS and Linux produce the same backend bytes and release digest. The build also removes the `?v=2` cache query and loads `gallery.js` from an external `start.js` after first paint, because Hub's boot route rejects query strings and installed Apps block inline scripts.

## Reproduce the check

The four files in upstream are unchanged from app-composer 63098aa11c44a7efcf827f570114a760396b003e under src/browser, src/lib and lib/launch-kit. The sheets build uses the original renderer, bounded reader and ZIP writer. It replaces the web request with a check of the installed revision and SHA-256 for every full preview. A thumbnail cannot stand in for the requested file. The manifest adds the archive digest. A saved copy cannot establish live permission or subsequent withdrawal.

Run the parent recovery check to build both SDK versions and compare every non-release field with the named-list edition. In a test installation, compare Friday night's four poster IDs with the same board on Maestro. Save the original website ZIPs as chromium-contact.zip and webkit-contact.zip beside wheel.json from Save for wheel. Download boards with the first one through four picks as chromium1.zip through chromium4.zip and repeat in WebKit with the webkit prefix. Then export all full entries in list.json order in groups of four as chromium-all-0.zip, chromium-all-4.zip and so on, repeating in WebKit. Run the following from tools/five.

    python3 sheets/verify.py DOWNLOADS INPUT/list.json MAESTRO

Also test a missing preview, a corrupted response and Cancel export during a delayed request. All three must leave downloads empty. Check removal, reordering, undo, saved decisions and the wheel handoff. Repeat on a phone. See [issue 37](https://github.com/loftwah/mycelium/issues/37) for managed host and live visibility checks.

## Include an approved upload

Shortlist a live image. Choose **Private contact sheet**, check the permitted uses and download the ZIP. Add up to three other picks, including archive images with full previews. The order follows the shortlist. The file includes private metadata. Anyone holding a copy can read it. Keep all three files together.

Share verifies each live file and revision during the read. After rendering, it checks the live picks together against one more library response before handing the ZIP to the host. A withdrawal after that response can still race the save. Previously downloaded copies remain readable. A failed check stops the whole export. Close the dialog, refresh the library and review your picks again. Live picks remain ineligible for a public board link.

For an authorised empty test library only, install Playwright and set SHARE_HOST to the absolute path of your private host adapter. Its open(browser, releaseId) returns an authenticated page, the matching app frame f and call(method, input). Keep authentication outside this repository. Put the installed release ID in the active field of RUN/share/local.log. From tools/five run these commands.

    node sheets/test-private.cjs RUN local
    python3 sheets/verify-private.py RUN/live-local INPUT/list.json

The local run injects a bad chunk and pauses reads in the second browser. It withdraws the fictional example while the last library check is waiting. For an authorised hosted test use remote and RUN/live-remote. This skips injection and withdraws before retry. Both cases leave a withdrawal record. Check the original shelf is unchanged.

## Shuffle and compare

In Archive, select Compact view, then Shuffle. Pin one poster. Go to Next and Previous. The first page should return in the same order with the same poster pinned. Shuffle again to change the order. The filter, density and comparison choices should stay in place. The random seed lasts for the current view.

Use the catalogue host settings and Playwright from the parent guide. Pass the output directory that contains share/local.log, then desktop or phone. The phone check uses a WebKit viewport. It cannot establish physical device support.

    node sheets/browse.cjs /path/to/build desktop
    node sheets/browse.cjs /path/to/build phone

## Reopen a shuffled page

Choose Archive, Shuffle and Next. Pin a poster and open Archive view. Keep view replaces the previous view for your signed-in Oyster account. Reload the host to reopen it. A second window needs to reopen Share if its copy has fallen behind. Forget view clears the saved copy. The current page stays on screen.

Save view file includes your search, scope, sort, paging, size and archive pins. Open view file previews it without changing account storage. Check your search before sharing. A different catalogue or a missing page must leave the current filters intact. Keep a shortlist separately for notes and decisions. Live uploads stay out of view files.

The sheets build declares one 4096-byte member key named archive-view. It uses the host revision for each write or reset. The grid uses mountMasonry from src/browser/share-gallery.ts at App Composer 63098aa11c44a7efcf827f570114a760396b003e. The normal unfiltered landscape lead takes two columns. Compact view keeps equal widths.

Use a clean test member with no saved view. Run these in order with SHARE_HOST pointing to catalogue/host.cjs and the same settings as the archive checks. The first test writes a fictional view and clears that test view. Wait for it to finish before checking the default layout.

    node sheets/view-test.cjs BUILD local
    node sheets/view-file.cjs BUILD local

## Empty galleries and filters

Open Liked artwork with no likes. Browse all artwork returns to the archive. When a search hides liked pieces, Clear filters keeps the liked collection selected. Remove one active filter to keep the others. If no picture shares the original’s tags, open the project or go back to the original artwork.

Run `node sheets/reaction-host.cjs BUILD` from the isolated host test directory with an empty fictional member, SHARE_HOST, CATALOGUE and APP_COMPOSER configured. The test uses the original gallery functions to compare every page in both directions. It also checks filter removal, keyboard focus, narrow touch input, subject identity and the project’s first page. The private catalogue snapshot cannot establish current live coverage.
