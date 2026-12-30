# Spin with Oyster member storage

Open Spin in a private Oyster installation running this build. Keep the test choices fictional. Local draws remain the default.

1. Choose Best of 3, then Wheel or Slots. Check **Save my next draw** before taking the first turn. The question and all choices go to this Oyster installation. Save the draw ID.
2. On another screen, sign in to the same Oyster account. Choose **Resume by ID** and open the draw. Compare the score and commitment before continuing. The owner sign-in represents one member, even across two browsers.
3. Advance from one screen. Try a turn on the other screen without refreshing. Spin should report the conflict and show the current score. Check it before deciding whether to advance again.
4. Finish and save the receipt. **Share result** asks for confirmation. Anyone with the temporary code and access to the read method can retrieve the entire finished result, including choices and seed. Revoke access to stop new reads. Existing copies remain readable.

A saved series is accessible for 30 days. The next saved draw removes expired records. This is logical expiry, with no immediate physical erasure guarantee. The read code expires after 15 minutes or with the series, whichever comes first. A new code replaces the last one. Neither the owner sign-in nor the temporary code belongs in an issue or a saved result.

## Watch a draw

In an open draw saved to Oyster, choose **Share live draw**. Read the disclosure before creating a code. Members with that code can see the question, every choice, the score and the eventual result. Pass the code privately. The recipient chooses **Watch a draw**, enters the code and uses **Refresh** after each turn. A finished result code also works here. A private draw ID only works for the owner.

**Stop watching** leaves the draw. **Revoke access** prevents further reads, including the next page of a long score. A viewer can keep information they already saw. A stale score remains on screen with a warning if a refresh fails. A live code works only for members and never authorises the receipt tool, even after the series ends. Create a separate finished result code for that tool. Doing so replaces the live code.

Run test.mjs for the database tests and ui/test-member.cjs against the built member bundle for separate fictional members. The paired installation test is boards/paired/watch.cjs. Public replay links, device camera checks and managed Team use remain open under #36.

## How it works

The original Spin SQL migrations and session implementation supply the scoring, commitment, expiry and compare-and-swap logic. The adapter binds control to the authenticated host member. The browser supplies a draw ID and expected revision. It cannot choose the member. A conflicting turn returns a 409 status inside the method reply with the new score. A host HTTP 200 can therefore accompany a refused turn. Open tallies use the original compact history format. Large responses are split into pages pinned to a revision.

The only advertised tool is `MAESTRO_SPIN.receipt`. Grant read access only to this installation. The input takes a temporary ticket. If the response includes `next`, send the same ticket, `offset` equal to next and `atRevision` equal to the returned revision. Join the record fragments before parsing JSON. A workflow, agent or Team key cannot act as the member who controls a draw. The member methods also check the authenticated caller. Method visibility alone would be insufficient.

## Recovery

Run [the parent recovery steps](../README.md). The member packages are in `$out/build/member/legacy/dist` and `$out/build/member/modern/dist`. The original five-client packages are retained separately. Keep the installation ID and durable state schema 1 across upgrades. A fresh installation has an empty database. Rebuilding the package cannot restore live scores. Use an isolated test host before upgrading. The code contains no host secrets.

Run `node tools/five/authority/test.mjs` for independent SQLite connections, simultaneous turns, stale updates, paging, revocation, expiry and member separation. With Playwright available, run `node tools/five/authority/ui/test-member.cjs "$out/build/member/legacy-client/bundle"` from a private scratch folder using an absolute script path. This test uses a simulated host with the real SQL adapter. The separate installed-host checks exercise Oyster itself.
