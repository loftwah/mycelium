# Link Check for Oyster

Choose **Example**, then **Keep for comparison** and **Fixed example**. The image address changes and both warnings disappear. With your own markup, paste the revised head and choose **Check preview**. The comparison stores the first check in this tab until you replace or clear it. Reports include current field values, changed field names and warning counts. They omit the previous values.

Remove private information first. The report includes public titles, descriptions and image paths. Rejected image addresses stay hidden. Query strings and fragments on image addresses stay out of reports and agent results, so comparison cannot distinguish changes to those parts. The original input still reaches the agent if you send it.

Paste the public HTML head before you announce a release. Choose **Check preview** to compare the first title and image declarations. The example has two titles and no image. **Fixed example** replaces it with one title and an HTTPS image declaration. Undo returns to your previous text. Copy or save a report before closing the App.

The browser processes the markup locally, never opens a pasted address and keeps no history after the tab closes. The preview describes tags. It cannot verify image pixels, a public response or platform rendering. Check the served page separately. Reports contain untrusted text, including any query strings you paste. Keep private data out of this tool.

## Reproduce and remix

Use Node 24.21. For source checks alone run `npm ci --ignore-scripts --include=dev` at the collection root and then `node link-check/test.mjs`. To build the installed App, run `npm ci` and `npm run build` inside link-check. For a standalone development preview, run node_modules/.bin/vite --host 127.0.0.1. Edit example.json to change the invitation. Keep the original under version control and give a redistributed fork its own registered identity. Start a clean local Oyster separately. Using its documented owner setup run oyster install ./dist --installation-id link-check. Confirm the target is your trial. Review the request for zero new permissions. Open Apps and select Link Check.

Save the previous dist directory before upgrading. For a rollback, install the earlier release under the same ID. Use the host’s App settings to remove a trial installation only after authorisation. A source folder, account, remote Computer, metered model or cloud build is unnecessary to run the installed App. The private test used local Oyster 0.102.1 with the locked scaffold SDK. This is not a fully qualified matched package set.

## Agent

Give a named key apps.read for link-check only. Discover LINK_CHECK.inspect via Forage. Pass an object with html set to the before field in example.json. Expect two problems. The after field returns an empty problems list. The operation sends its input to the host, unlike manual browser entry. Send only public text with at most 32,000 characters. Empty input fails schema validation and may show a generic host error. Revoke the test grant when finished.

## Credits

Adapted from the MIT [Link Check parser](https://github.com/loftwah/app-composer-linkcheck/blob/9231bed763751cf1f15e0e54ad991ce5b1f23669/src/inspection.ts) by Dean Lofts. Keep LICENSE. htmlparser2 and the other dependencies retain their original terms. No external image assets or custom fonts. The [independent project](https://github.com/loftwah/app-composer-linkcheck/issues/70) owns support and review. Private build only.
