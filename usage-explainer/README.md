# Usage Explainer

Use `gallery 0` for a measured zero, `gallery ~2400` for an estimate and `gallery ?` for a gap. A single estimated or missing value excludes that alias from both totals. Reports preserve the original inputs and list the excluded aliases separately. The agent receives estimates in earlierEstimate and laterEstimate, separate from measured counts.

Run `node inspect.mjs` for a fictional comparison. Run `node inspect.mjs earlier.txt later.txt` to compare two files. The browser supports the same text format. Change gallery from 5700 to 200 on the later day to turn the example from 2,760 extra requests into 2,740 fewer.

Start with a date in YYYY-MM-DD format. For each complete UTC day, add up requests across event types per service. Use the same invented alias on both days. Use ? when a count is unavailable. Never enter a token, hostname, original report or account identifier. Incomplete rows stay outside both totals. The three largest differences are ordered by magnitude. Equal differences follow alias order. These counts cannot establish cost.

Select **Save report** to keep the inputs and results together. Use **Reopen a saved report** to recalculate from the inputs. If saving fails in a host, copy the selected report into a UTF-8 file ending in .json. Browser comparisons stay in memory. The separate compare method sends only the two supplied strings to your host. Keep those inputs anonymous too.

Use Node 24.21, `npm ci`, `node test.mjs` and `npm run build`. Keep dist/release.json beside dist/artifacts. To remix, edit your text inputs or change the demo in src/backend/compare.mjs and adjust the expected totals in test.mjs. Use your own App ID for a separate fork. Test changes on an isolated Oyster. Retain the current release for rollback at the same installation ID. Save your files before removal through the host.

The report structure follows the [Cloudflare audit](https://github.com/loftwah/cloudflare-cost-audit/blob/186a435fa19b5951dd778d7e50412249a6470ed6/skills/cloudflare-cost-audit/scripts/audit.py). No original audit code, API request, price model or private data is bundled. Hosting and build charges are unknown. [Issue 1](https://github.com/loftwah/cloudflare-cost-audit/issues/1) owns compatibility, release, support and withdrawal. Private trial only.
