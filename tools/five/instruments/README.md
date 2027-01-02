# Play a project in Spin

Open the drum machine in Spin. Under My beats, import [Four Bars](Four-bars.json). Play it at 92 BPM, export the project and reopen it in a new tab. Compare the MIDI download with [the supplied file](Four-bars.mid). WAV renders may vary between browsers.

When the host denies IndexedDB, SP-16 starts with tab storage. Export Project before closing the tab. Choose With samples if you imported your own sounds. To keep them in the current Oyster account, choose **Use account storage** and read the confirmation. Account saving includes future edits and imported sounds. A paused library takes precedence over a new tab. Export the tab before reconnecting.

The first copy keeps account saving off until all records are ready. If the transfer stops, keep the tab open. Export a copy, then retry. A lost final response can leave a complete copy in the account. If Spin reports that the library changed, export before reopening. A new attempt discards unfinished staging data. Delete library clears both staged and saved records for that member. This procedure cannot reconstruct a partial save made by an older build.

The score service has no beat storage. MIDI file export and physical MIDI access need separate tests.

## Rebuild

Run the boards build in the parent guide. The build checks every file in assets.json, copies the instrument for this release and adjusts the paths for Oyster. The 465 files under public and the two Four Bars fixtures come from App Composer revision 63098aa11c44a7efcf827f570114a760396b003e. The fixtures live under public/drum-machines/daw upstream. See sources.json for sample provenance. Keep changes to the host integration in stage.mjs and session.js. Reconcile the manifest and both release pins when refreshing upstream.

## Repeat in an isolated browser

Call the function exported by exercise.cjs with a signed-in Playwright page, its loaded Spin frame, the expected release ID and an absolute output filename prefix in a private temporary directory. Use a fresh test profile with downloads enabled and a 1300 by 950 viewport. The test changes the viewport, saves a test beat, reloads and reimports. Run separately in Chromium and WebKit. It expects the restricted storage path. Review screenshots, networking and browser warnings as well as assertions. The test samples Jazz Club and counts the banks. Listening to every sample and testing external devices remain separate work.

## MIDI, portable kits and Play Along

Use a fresh page for each test with the same parameters as exercise.cjs. Allow local blob URLs in the isolated browser so WebKit can play a selected file. Keep the network limited to the test host.

* transfer.cjs imports the supplied MIDI, checks undo, redo and malformed input, then declines and accepts the MP-16 notes export on separate attempts. It reimports the notes and compares both ways of restoring a different kit over an existing pattern. This tests the exported file inside Spin. Testing on MP-16 itself is separate.
* backing.cjs takes one extra parameter, wav, pointing to the Four Bars WAV from exercise.cjs. It checks the waveform, estimate, cue, timing nudges, speed, playback, Stop All and unload. Use the Track BPM field if an estimate sounds wrong. With 92 BPM entered, 75% speed gives 69 BPM.
* Run node tools/five/instruments/pulse.test.cjs for synthetic onset timing, short input and silence. The estimator looks for a pulse over one, two and four beats. It can still misread a complex rhythm. Only the selected file is decoded in the browser.

## Keep a soundboard kit

In paired Spin, expand Quick pads and choose **Add sounds**. Drop a file onto one pad to replace it. If the browser blocks device storage, My kits lasts until you reload or close the app. Choose **Export kit file** first. Reopen the download with **Open kit file**. It contains your samples, so check the contents before sharing it. SP-16 project saving is separate.

Under **Files & draws**, choose **Keep sound, pad layout and theme in my account** to remember the win chime, sound switch, pad volume, playback modes, keyboard layout and wheel theme when device storage is blocked. Clearing this option removes the saved settings. The current tab keeps its choices. This setting sends no samples, filenames, draw records or questions.

Run `node --test tools/five/instruments/kit-store.test.mjs` from the repository root. For installed tests, follow the [disposable host instructions](../standard/RECOVERY.md#test-the-saved-examples-on-a-clean-host) through installation. Start with no saved player settings in the trial account. From WORK run `node "$S/spin-deck.mjs"` and `node "$S/spin-station.mjs"`. The first test changes and clears the trial account’s sound preferences, simulates a pad drop, checks a damaged kit and compares the exported sample bytes before and after reopening. The second checks the draw controls with a keyboard and emulated touch. Neither covers a physical phone.
