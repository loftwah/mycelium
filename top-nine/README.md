# Your Top Nine

Open **Start from a template** and choose **Live set** or **Location scout**. Edit the title, move an entry and review the numbered image description. Save the PNG and the JSON board separately. Undo returns to the previous board after a template change.

Put nine favourites in order. Switch the first and last, try a new colour, then select **Save PNG**. **Save board** gives you a JSON file that opens in this app. Save both before closing the tab.

The poster uses local type and shapes drawn from the names. Choose **Copy or save by hand** if the host blocks downloads. Save the full-size image from the preview and copy the editable board into a UTF-8 file ending in .json. The image description follows the printed order. Keep private names off shared boards.

If Oyster asks to save a file, check the name and choose Save. Cancel leaves the board intact. In Oyster 0.102.1 and 0.102.2 the host can pause further prompts for 5.25 seconds after Cancel. Wait six seconds and press Save PNG again, or use the picture below the controls. If the image cannot be made, save the editable board.

## Build and remix

Use Node 24.21 with the supplied lockfile. Run `npm ci` and `npm run build`. Check dist/release.json and keep dist/artifacts beside it. Test locally with an authorised development Oyster. To change the example, edit example.json and open it in the app. To ship a different default, update the sample in src/backend/rank.mjs as well. Use a fresh App ID and preserve the MIT notice when distributing a permitted fork.

The browser draws an 1800 × 2100 poster and keeps the board in memory. The separate read-only rank method sends a title and nine labels to its host and returns ordered labels and text. No model or billable service is required by the app. Hosting and build charges are unknown. Never include a host key.

Keep the last working release before an upgrade. Open the new release in isolation, check a saved board and compare the picture and description. To roll back, reinstall the earlier release at the same installation ID. Save your files before removing the app through the host.

Private adaptation of [Maestro's ranked text format](https://github.com/loftwah/app-composer/blob/26737be5e7761d20fa1ae358c421a3778529de2c/src/lib/top-nine-alt-text.ts). [Issue 2477](https://github.com/loftwah/app-composer/issues/2477) owns support, release and withdrawal. No gallery images, remote fonts, paid generation, hosted listing or source release are included.
