# What a release must cover

Start with [the inventory](https://github.com/loftwah/mycelium/issues/43), [the full products](https://github.com/loftwah/mycelium/issues/5) and [the managed demonstration](https://github.com/loftwah/mycelium/issues/41). Spin Draw and Spin are distinct. Share is its own product. A local build, a screenshot or an old release count cannot stand in for a managed installation.

## Before reporting delivery

1. Run the following commands from the Mycelium checkout. Use an up-to-date App Composer checkout on main. The sibling option expects the portfolio repositories alongside it. On CI the public main branch is checked as data, without executing upstream code.
2. Compare every reported addition, edit, removal or rename with the original. Record which person uses it, what they can do, how to reach it, the expected result and the responsible issue. Cover flags, roles, accessibility, stored state, offline behaviour and failures. Map aliases to the same issue. A missing original needs investigation.
3. Edit register.json only after reconciling each difference in the issue. Update the revision and related test. Preserve historical names and decisions. Run the negative tests and repeat the comparison. No accepted scope reduction is implicit.
4. Run the human and device comparisons in each issue. The inventory flags structural changes. It cannot discover every changed behaviour inside an existing file, validate controls at runtime, check the completeness of a manual checklist or establish delivery.

    python3 tools/coverage/test_audit.py
    python3 tools/coverage/issues.py
    python3 tools/coverage/audit.py --composer ../app-composer --siblings

The CI check runs on Mycelium pushes, pull requests and manual dispatch. A change only in another repository does not immediately run it. For local discovery, sibling repositories are matched by Git remote. Earlier checkout folders named app-composer-release and app-composer-rapper-mix-review belong to the main App Composer repository.

## What is counted

[register.json](register.json) separates the original eleven under issues 44–54, Stage Relay under 55, the five full products under 36–40 and seven additional projects under 56–62. These are responsibilities. They do not imply 24 installed apps. The two shared delivery tasks cover managed proof and reproducible builds. Issue numbers 6, 7 and 9–12 concern separate proposals.

The project map combines portfolio and reference entries with hosted minis and the catalogue. Play, Share, hosted routes and games overlap those records. Keep an explicit record of the overlap when assigning features. Wider portfolio, retired projects and product proposals do not become shipping commitments automatically.

### Private Studio files in Share

Open **My Studio files** in the Share media library. [Share #37](https://github.com/loftwah/mycelium/issues/37) owns navigation, the image, audio and video filters, and theme changes. [Media Studio #56](https://github.com/loftwah/mycelium/issues/56) owns access to the files and their projects. Compare an authorised visitor with a signed-out visitor using fictional files. Check the project link and download before and after revoking test access. Keep private file names, searches and previews out of public results, referrers and shared caches.

The inventory checks the page at the original Git revision, including changes that leave its path intact. It cannot verify a visitor’s permissions. Record both roles in the managed comparison.
