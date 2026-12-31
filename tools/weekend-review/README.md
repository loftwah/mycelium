# Which Finch made Draw 1?

Run from the collection root with Python 3.9 or later. The output stays on this machine. It uses the existing [weekend exercise](../weekend.py) and a disposable database.

```sh
python3 tools/weekend-review/build.py /tmp/weekend-review
open /tmp/weekend-review/index.html
```

Find Draw 1 by Finch #66 under Games. There is another Finch. Set the reader to version 1 and restrict the search to compatible releases. Change to all versions, find maker 1 and try to open the newer release. Retry with reader 2. You should see the same maker and release number. Clear the filters to browse the 698 remaining entries.

The reader is an offline rehearsal. It shows synthetic records and simulates opening a copy. It never installs software. The compatibility rule uses the release version as the minimum reader version. Credits keep the parent number and version after withdrawal. Only listed titles reach the page.

For the keyboard and touch replay, use an existing Playwright installation with Chromium and WebKit. Set PLAYWRIGHT_MODULE to the absolute path of the Playwright module if it lives outside the checkout.

```sh
node tools/weekend-review/check.mjs /tmp/weekend-review
```

Read metrics.json separately as the operator. It records a truncated submission and two retries, the held permission and cost changes, a moderator decision, simulated queue ages and local ticket routing times. The queue model assigns each arrival to the next available reviewer. It cannot predict human response times. No production traffic, publication or external proposal is part of this exercise.
