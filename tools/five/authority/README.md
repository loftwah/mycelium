# Spin with Oyster member storage

Open [Spin](https://oyster-media.loftwah.workers.dev/apps/maestro-spin/) on the private Oyster server. Keep the test choices fictional. Local draws remain the default.

1. Choose Best of 3, then Wheel or Slots. Check **Save my next draw** before taking the first turn. The question and all choices go to this Oyster installation. Save the draw ID.
2. On another screen, sign in to the same Oyster account. Choose **Resume by ID** and open the draw. Compare the score and commitment before continuing. The owner sign-in represents one member, even across two browsers.
3. Advance from one screen. Try a turn on the other screen without refreshing. Spin should report the conflict and show the current score. Check it before deciding whether to advance again.
4. Finish and save the receipt. **Share result** asks for confirmation. Anyone with the temporary code and access to the read method can retrieve the entire finished result, including choices and seed. Revoke access to stop new reads. Existing copies remain readable.

A saved series is accessible for 30 days. The next saved draw removes expired records. This is logical expiry, with no immediate physical erasure guarantee. The read code expires after 15 minutes or with the series, whichever comes first. A new code replaces the last one. Neither the owner sign-in nor the temporary code belongs in an issue or a saved result.

## How it works

The original Spin SQL migrations and session implementation supply the scoring, commitment, expiry and compare-and-swap logic. The adapter binds control to the authenticated host member. The browser supplies a draw ID and expected revision. It cannot choose the member. A conflicting turn returns a 409 status inside the method reply with the new score. A host HTTP 200 can therefore accompany a refused turn. Open tallies use the original compact history format. Large responses are split into pages pinned to a revision.

The only advertised tool is `MAESTRO_SPIN.receipt`. Grant read access only to this installation. The input takes a temporary ticket. If the response includes `next`, send the same ticket, `offset` equal to next and `atRevision` equal to the returned revision. Join the record fragments before parsing JSON. A workflow, agent or Team key cannot act as the member who controls a draw. The five member methods also check the authenticated caller. Method visibility alone would be insufficient.

## Recovery

Run [the parent recovery steps](../README.md). The member packages are in `$out/build/member/legacy/dist` and `$out/build/member/modern/dist`. The original five-client packages are retained separately. Keep the installation ID and durable state schema 1 across upgrades. A fresh installation has an empty database. Rebuilding the package cannot restore live scores. Use an isolated test host before upgrading. The code contains no host secrets.

Run `node tools/five/authority/test.mjs` for independent SQLite connections, simultaneous turns, stale updates, paging, revocation, expiry and member separation. With Playwright available, run `node tools/five/authority/ui/test-member.cjs "$out/build/member/legacy-client/bundle"` from a private scratch folder using an absolute script path. This test uses a simulated host with the real SQL adapter. The separate installed-host checks exercise Oyster itself.
