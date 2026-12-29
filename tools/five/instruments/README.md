# Play a project in Spin

Open the drum machine in Spin. Under My beats, import [Four Bars](Four-bars.json). Play it at 92 BPM, export the project and reopen it in a new tab. Compare the MIDI download with [the supplied file](Four-bars.mid). WAV renders may vary between browsers.

**Export before refreshing.** If the host denies IndexedDB, named saves last only while this document stays open. The warning in My beats indicates that mode. The shared score service has no beat storage. MIDI file export and physical MIDI access are separate tests.

## Rebuild

Run the boards build in the parent guide. The build checks every file in assets.json, copies the instrument for this release and adjusts the paths for Oyster. The 465 files under public and the two Four Bars fixtures come from App Composer revision 63098aa11c44a7efcf827f570114a760396b003e. The fixtures live under public/drum-machines/daw upstream. See sources.json for sample provenance. Keep changes to the host integration in stage.mjs and session.js. Reconcile the manifest and both release pins when refreshing upstream.

## Repeat in an isolated browser

Call the function exported by exercise.cjs with a signed-in Playwright page, its loaded Spin frame, the expected release ID and an absolute output filename prefix in a private temporary directory. Use a fresh test profile with downloads enabled and a 1300 by 950 viewport. The test changes the viewport, saves a test beat, reloads and reimports. Run separately in Chromium and WebKit. It expects the restricted storage path. Review screenshots, networking and browser warnings as well as assertions. The test samples Jazz Club and counts the banks. Listening to every sample and testing external devices remain separate work.
