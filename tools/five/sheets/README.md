# Download a Share contact sheet

Open Share → Archive. Select Originals and shortlist one to four posters. Open Board, check the order and choose Download contact sheet. The ZIP contains a JPEG, credits.txt and provenance.json. The artwork comes from the installed archive. Check current availability and permission in Maestro before you distribute a copy.

If any preview is missing, the whole export stays disabled. Copy the board link to try all the picks together on Maestro. Private uploads and named list details stay out of the ZIP.

## Reproduce the check

The four files in upstream are unchanged from app-composer 63098aa11c44a7efcf827f570114a760396b003e under src/browser, src/lib and lib/launch-kit. The sheets build uses the original renderer, bounded reader and ZIP writer. It replaces the web request with a check of the installed revision and SHA-256 for every full preview. A thumbnail cannot stand in for the requested file. The manifest adds the archive digest. A saved copy cannot establish live permission or subsequent withdrawal.

Run the parent recovery check to build both SDK versions and compare every non-release field with the named-list edition. In a test installation, compare Friday night's four poster IDs with the same board on Maestro. Save the original website ZIPs as chromium-contact.zip and webkit-contact.zip beside wheel.json from Save for wheel. Download boards with the first one through four picks as chromium1.zip through chromium4.zip and repeat in WebKit with the webkit prefix. Then export all full entries in list.json order in groups of four as chromium-all-0.zip, chromium-all-4.zip and so on, repeating in WebKit. Run the following from tools/five.

    python3 sheets/verify.py DOWNLOADS INPUT/list.json MAESTRO

Also test a missing preview, a corrupted response and Cancel export during a delayed request. All three must leave downloads empty. Check removal, reordering, undo, saved decisions and the wheel handoff. Repeat on a phone. See [issue 37](https://github.com/loftwah/mycelium/issues/37) for managed host and live visibility checks.
