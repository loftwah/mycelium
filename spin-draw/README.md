# Spin Draw

Decide who speaks first. Enter 2–160 distinct names on separate lines. Choose Draw order. Add an initial if two names match. Choose Save draw to keep the result and your place. If the clipboard is unavailable the App selects the result for manual copying. Editing the list clears the old result.

## Build and install

Use Node 24.21 and npm ci followed by npm run build. The local trial used Oyster 0.102.1, CLI 0.34.12 and create-fungi-app 0.0.437. This is an observed combination outside the recommended matching row. See https://docs.fungi.computer/reference/versions-that-work-together for qualification before wider distribution.

Use npm run dev for a local preview. Follow https://docs.fungi.computer/guides/ship-your-app to set OYSTER_URL and OYSTER_OWNER_KEY privately for the intended host. Run the host’s oyster install ./dist --installation-id spin-draw and inspect the requested access. Expect no grants. Open Apps, then Spin Draw. To update, retain dist outside the source folder, change src/App.tsx or src/draw.css, rebuild and reinstall under the same ID. Reinstall the earlier directory to roll back. To remove, select the test installation in host App settings, check the identity and use the host removal control with owner authorisation. Removal is untested.

## Agent

Use a named grant and forage.search({query:"draw"}) in Oyster MCP. On the tested installation call SPIN_DRAW.draw({names:"River\nJo\nSam"}). Expect order with three numbered lines. Try Jo twice and expect an error. Sending names starts a fresh draw each time. The browser runs the same code locally. Agent inputs pass through the host and may be logged. Use fictional labels for testing. No model, payment, external data or Computer grant is needed by the draw.

The Spin modules come from loftwah/app-composer a0266bfea0b293523af0202960d725fa93d58a28 under MIT. Keep LICENSE. The official scaffold and its dependencies retain their own terms. Review bundled fonts and notices before redistribution. Do not deploy the scaffold host configuration. For a Team, use the Bonsai App flow and its assigned identity. No listing has been published.

## Running a room

Choose Present to put one name on screen and hide the list. For a gig, open Stage settings and choose Use open mic settings. You’ll see the current act and the next two so they can get ready. Change the event name and choose how many people to show before you project it. Use the arrow keys or Next and Back to move between speakers. If someone steps out, choose Move to end. Everyone else keeps their place. Press Escape or choose Exit stage to return to the full list. Print from the full list for a paper copy.

Open Change line-up to add a late arrival, correct a name, move an act or withdraw someone. Positions count from the top, including people who’ve already spoken. Moving an act keeps the mic with the same person. Move to end passes the mic to the next person. Withdrawing the final speaker steps back one turn if nobody follows. Tap a name in the running order to go straight to their turn. Use Undo or Redo if you make a mistake.

Save draw asks Fungi to download spin-draw.json. In a standalone preview the browser handles the request directly. Check your downloads before closing the app. If downloads are blocked, copy the ticket in the field that appears. Open draw reads a file. Paste a saved draw accepts the same text from an agent or another browser. A valid ticket restores the names, exact order and current speaker, or all the teams. Version 0.4.0 also saves your event title and display settings. Earlier versions can read the draw but drop the new settings when they save it again. A damaged ticket leaves the current list alone. Use Undo to reverse an import. Choose Edit list to reuse the same names for a new draw.

Tickets are editable plain text. Anyone with a copy can read every name or change the outcome. Only share a ticket with people who should have the full list. A ticket has no live connection to its creator. Agree who holds the current turn before handing it over.

Pass a ticket to an agent with SPIN_DRAW.draw({ticket, action:"show"}). Use "next" to advance or "defer" to move the current speaker to the end. Save the returned ticket each time. Repeating a ticket and action gives the same result. A new draw with names is random.

## Shortcuts and limits

Use Next and Back to keep your place. The highlighted speaker changes without reshuffling anyone. Choose Edit list, then Teams to split the same names into 2–12 groups. Each person appears once. Group sizes differ by at most one. Undo and Redo keep up to 50 changes until you reload. To recover after a reload, select Remember my latest draw in this tab. Choose Resume last draw after reloading. Select Remember again to keep saving changes. Editing the list pauses saving until you opt back in. If the browser blocks tab storage, you’ll see a reminder beside Save draw instead of a checkbox. Use Save draw to keep a separate copy. On a shared computer uncheck Remember or choose Forget saved draw, then close the tab when you finish. A saved file stays on the device until you remove it.

Press Control + Enter or Command + Enter in the list to draw. If Copy asks for manual copying, use the selected text. If the browser loses the selection, select the text in the Copy manually field again.

For agents, call SPIN_DRAW.draw({names:"River\nJo\nSam",teams:2}) to split three people into two teams. Omit teams to get a speaking order. Do not automatically retry a draw when its response is lost. Repeating the request shuffles again. Keep the first result if you need to repeat the announcement.

Run node check.mjs to exercise the draws. For browser checks serve the built collection with python3 tools/preview.py from the collection root, then run node browser-check.cjs from spin-draw. Use PLAYWRIGHT_MODULE to point to an installed Playwright package and add --webkit to test WebKit. Set AXE_PATH to a local axe.min.js for accessibility checks and SPIN_EVIDENCE to an existing directory for screenshots. To customise the display colour, change --signal in src/draw.css and check contrast against the display and the order list. Rebuild under a separate project identity for a remix. Keep access keys out of source and archives.
