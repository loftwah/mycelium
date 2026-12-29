# Download a Share contact sheet

Open Share → Archive. Select Originals and shortlist one to four posters. Open Board, check the order and choose Download contact sheet. The ZIP contains a JPEG, credits.txt and provenance.json. The artwork comes from the installed archive. Check current availability and permission in Maestro before you distribute a copy.

If any preview is missing, the whole export stays disabled. Copy the board link to try all the picks together on Maestro. Private uploads and named list details stay out of the ZIP.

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
