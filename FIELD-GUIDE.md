# Who’s up next?

## For hosts

**On the [Loftwah Team](https://loftwah.fungi.team/teams/team_52zz184cfo45ki3v2rhnk), choose Apps → Spin Draw.** Try five names, draw an order and advance once. Choose Save draw before you close the window. To pick up on another screen, choose Paste a saved draw, paste the ticket and select Resume draw. Check the name and turn number. Only share the ticket with someone who can see the whole list.

**Run one round and hand it over.** One person can draw names, skip someone who’s outside, then give the next host a file that remembers whose turn it is. This works today with fictional names on our private installation. Everyone editing the same list from their phones is still an idea.

1. [Open Spin Draw](https://oyster-media.loftwah.workers.dev/apps/spin-draw/) with your existing private login. Try five aliases. Draw once and save.
2. [Open Stage Relay](https://oyster-media.loftwah.workers.dev/apps/stage-relay/) and load that file. Check who’s next, start the clock, advance once and save the new file.
3. Reopen the new file in Spin Draw. Can the next host pick up without asking you? If the order changed, record the step and device. Keep names out of the report.

**Try karaoke first.** Use a draw for the first round and let a second host take over. A signup queue needs a fair rule for repeats and missed turns. If paper wins, write down where it was easier.

| Proposed use | What to prove before relying on it |
|---|---|
| [Karaoke](https://github.com/loftwah/mycelium/issues/9) | Two singers called Sam keep their own turns. |
| [Trivia](https://github.com/loftwah/mycelium/issues/10) | Teams cannot see the answer early. |
| [Sports and events](https://github.com/loftwah/mycelium/issues/11) | A court closes and players get the right new call. |
| [Footy tips](https://github.com/loftwah/mycelium/issues/6) | Late tips stay locked and a corrected result updates the ladder. |
| [Rosters](https://github.com/loftwah/mycelium/issues/12) | A shift stays covered until a swap is approved. |
| [Menus and orders](https://github.com/loftwah/mycelium/issues/7) | A dropped connection never sends a second kitchen order. |

## Eight things to try

Open [Loftwah](https://loftwah.fungi.team/teams/team_52zz184cfo45ki3v2rhnk) and choose **Apps**. The examples below use fictional data. Keep a copy before closing a session.

| App | Try this | What to check |
| --- | --- | --- |
| Spin Draw | Paste [the saved draw](tools/round3/managed/moss.json) and resume. | Moss is second. Pippa follows. |
| Cut Clock | Save the example at 120 BPM. | The [three labels](tools/round3/managed/cut-labels.txt) end at one, three and six seconds. |
| Sleeve | Pin After dark, then replace Jetty’s link with a dash. | The [history](tools/round3/managed/sleeve-2.txt) keeps the credit and removes the address. |
| Link Check | Choose Example, Keep for comparison, then Fixed example. | [Two warnings clear](tools/round3/managed/link-check.txt). The app checks pasted markup without fetching the image. |
| Your Top Nine | Choose Live set, then swap 1 and 9. | Encore comes first on both the poster and the [editable board](tools/round3/managed/top-nine.json). |
| Usage Explainer | In the [sample](tools/round3/managed/usage-2026-12-06.json), change 5700 to ~5700 and compare. | The estimate drops out. A rise of 2,760 becomes a fall of 540. |
| Pass the Phone | Choose Bracket → Resume a bracket. Paste the [saved quarter-finals](tools/round3/managed/quarter-finals.json) and choose Resume matches. Pick River stage, Film club, River stage and River stage. | Compare Share round with [River stage beats Film club](tools/round3/managed/bracket.txt). Save bracket includes all names. Replay clears all later results, even an unrelated semi-final. [Event organisers need a different correction rule](https://github.com/loftwah/mycelium/issues/11). |
| This or That | Choose Night ferry. Shuffle in Remix and cancel. Finish the round. | [The answer sheet](tools/round3/managed/picks.txt) remembers Night ferry. [The blank pack](tools/round3/managed/questions.txt) gives both choices without marking the selection. |

For Launch Kit, Dock Drop and Migration Map, use the private Oyster links in the [collection](README.md). [The three managed installs](https://github.com/loftwah/mycelium/issues/29) are still open.

## What changes when a Maestro app moves to Fungi?

Imagine the karaoke host goes home after the second singer. The next host needs the order and the current turn. In Spin Draw, the ticket carries both. The new host can resume on screen. With permission, an agent can read the same ticket and return the next turn. Nobody has to type the names again. Typing them again would shuffle everybody.

**Try the handoff on Loftwah.** In Spin Draw choose **Paste a saved draw**, paste this fictional ticket and choose **Resume draw**.

```json
{"format":"spin-draw/1","entries":["River","Jo","Sam","Moss","Pippa"],"picks":[0,3,4,2,1],"cursor":1}
```

Moss should be second and Pippa next. This ticket came back from Shiitake. It still worked after we removed the agent’s access. Save before closing because the Team window could not remember the turn. Two hosts with copies can go in different directions. Agree who holds the current copy.

The look and controls are ours to keep. Spin Draw covers one part of Spin. [The port checklist](https://github.com/loftwah/mycelium/issues/5) tracks what is still missing.

## For builders

Follow one action through the source. The [interface](spin-draw/index.html) is ordinary web content. The [manifest](spin-draw/package.json) tells Fungi what to build and which permissions the App requests. The [draw method](spin-draw/src/backend/methods.ts) defines the inputs, outputs and read access for an agent. [Session logic](spin-draw/src/backend/session.mjs) interprets the ticket. Our choice of a portable file keeps this action independent of a shared database.

On Loftwah, Inkcap saves the source, Bonsai records the Git revision and Hub builds a release for the Team to install. Check the revision before accepting it. We resumed a saved turn through an upgrade, a rollback and a reinstall. That tests file compatibility. It leaves automatic persistence and concurrent editing unproven.

**Port the existing workflow first.** [Compare against the original](https://github.com/loftwah/mycelium/issues/5) with the same input, output and recovery test. Preserve the useful controls. Add a Fungi integration where someone benefits from an installed tool, a repeatable agent action or a remix. Keep an ordinary link for guests if that is faster.

Eleven Apps and one remix run on private self-hosted Oyster. Each exposes a scoped method. For example, call `SPIN_DRAW.draw` with five names, keep its returned ticket and use `show` with that ticket to recover the order. Calling with names again reshuffles. The file is editable and contains every name. It is unsuitable for proving a contested result.

**Reproduce one handoff.** Use [private 3.6.1](https://github.com/loftwah/mycelium/releases/tag/private-3.6.1) for the matching host. Verify checksums, restrict read access to that installation, compare the agent result with the screen, revoke access and verify HTTP 401. The Mac trial uses 0.102.1 and the self-hosted installation uses 0.25.0. On the managed Team, [try the eight installed Apps](#eight-things-to-try). Direct Computer Git returned HTTP 403. Agent checks on Oyster cover those hosts only. [Track delivery here](https://github.com/loftwah/mycelium/issues/4).

For live use, prove separate roles, durable shared records, conflicting edits, safe retries and recovery on two devices before accepting real orders or staff details. Decide who can see what. Run the same task with a sheet of paper or a spreadsheet and compare mistakes and time to recover.
