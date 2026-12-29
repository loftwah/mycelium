import { useEffect, useRef, useState } from "react";
import { round } from "./backend/round.mjs";
import { encode, operate, restore } from "./backend/session.mjs";
import "./draw.css";

type Sheet = {
  names: string;
  teams?: number;
  result?: ReturnType<typeof round>;
  cursor: number;
};
const blank: Sheet = { names: "", cursor: 0 };
const pad = (value: number) => String(value).padStart(2, "0");

export function App() {
  const [sheet, setSheet] = useState(blank);
  const [undo, save] = useState<Sheet>();
  const [error, warn] = useState("");
  const [note, status] = useState("");
  const [manual, setManual] = useState(false);
  const [present, stage] = useState(false);
  const [ticket, showTicket] = useState("");
  const [paste, setPaste] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const copyBox = useRef<HTMLTextAreaElement>(null);
  const pending = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const { names, teams, result, cursor } = sheet;
  const turns: string[] = result?.turns ?? [];
  const groups: { name: string; members: string[] }[] | undefined =
    result?.groups;
  const count = names.split(/\r\n?|\n/).filter((s) => s.trim()).length;

  function change(next: Sheet, checkpoint = false) {
    if (checkpoint) save(sheet);
    pending.current++;
    setSheet(next);
    showTicket("");
    if (!next.result || next.teams) stage(false);
    warn("");
    status("");
    setManual(false);
  }
  function draw() {
    const next = round(names, teams);
    if (next.error) {
      warn(next.error);
      input.current?.focus();
      return;
    }
    change({ ...sheet, cursor: 0, result: next }, true);
  }
  async function copy() {
    if (!result) return;
    const request = ++pending.current;
    try {
      await navigator.clipboard.writeText(result.order);
      if (request === pending.current) {
        setManual(false);
        status("Copied.");
      }
    } catch {
      if (request !== pending.current) return;
      setManual(true);
      status("Use Copy on the selected text below.");
      requestAnimationFrame(() => {
        if (request === pending.current) {
          copyBox.current?.focus();
          copyBox.current?.select();
        }
      });
    }
  }
  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);
  const step = (offset: number) =>
    change({ ...sheet, cursor: cursor + offset });
  function openDraw(text: string) {
    const loaded = restore(text);
    if ("error" in loaded)
      return warn(loaded.error || "Choose a Spin Draw file.");
    change(loaded.sheet, true);
    setPaste("");
  }
  async function readFile(selected: File) {
    const request = ++pending.current;
    try {
      if (selected.size > 65536) throw new Error();
      const text = await selected.text();
      if (request === pending.current) openDraw(text);
    } catch {
      if (request === pending.current)
        warn("Choose a Spin Draw file under 64 KB.");
    }
  }
  function download() {
    const text = encode(sheet);
    showTicket(text);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([text], { type: "application/json" }),
    );
    link.download = "spin-draw.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  useEffect(() => {
    if (!present) return;
    heading.current?.focus();
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
      if (e.key === "Escape") stage(false);
      else if (e.key === "ArrowRight" && cursor < turns.length - 1) step(1);
      else if (e.key === "ArrowLeft" && cursor > 0) step(-1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [present, sheet]);
  return (
    <main className={present ? "present" : undefined}>
      <header>
        <strong>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="23" />
            <g stroke="white" strokeWidth="5" transform="rotate(-34 24 24)">
              <path d="M10 24h28M15 15h18M15 33h18" />
            </g>
          </svg>
          Spin Draw
        </strong>
        <button
          disabled={!undo}
          onClick={() => {
            if (undo) {
              change(undo);
              save(undefined);
            }
          }}
        >
          ↶ Undo
        </button>
      </header>
      {!result ? (
        <>
          <h1>{teams ? "Who’s together?" : "Who goes first?"}</h1>
          <div className="switch" role="group" aria-label="Draw type">
            <button
              aria-pressed={!teams}
              onClick={() => change({ ...sheet, teams: undefined })}
            >
              Order
            </button>
            <button
              aria-pressed={!!teams}
              onClick={() => change({ ...sheet, teams: teams || 2 })}
            >
              Teams
            </button>
          </div>
          {teams && (
            <label className="team">
              Number of teams
              <select
                value={teams}
                onChange={(e) =>
                  change({ ...sheet, teams: Number(e.target.value) })
                }
              >
                {Array.from({ length: 11 }, (_, i) => (
                  <option key={i}>{i + 2}</option>
                ))}
              </select>
            </label>
          )}
          <label htmlFor="names">Enter 2–160 names, one per line.</label>
          <textarea
            ref={input}
            id="names"
            aria-invalid={!!error}
            aria-describedby="error"
            rows={5}
            placeholder={"River\nJo\nSam"}
            value={names}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => change({ ...sheet, names: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                draw();
              }
            }}
          />
          <div className="bar">
            <span>
              {count} {count === 1 ? "name" : "names"}
            </span>
            <button disabled={!names} onClick={() => change(blank, true)}>
              Clear
            </button>
          </div>
          <div role="alert" id="error">
            {error}
          </div>
          <button className="go" onClick={draw}>
            {teams ? "Draw teams" : "Draw order"}{" "}
            <span aria-hidden="true">↗</span>
          </button>
          <div className="pair">
            <button
              onClick={() =>
                change({ ...sheet, names: "River\nJo\nSam\nMoss\nPippa" }, true)
              }
            >
              Try five names
            </button>
            <button onClick={() => file.current?.click()}>Open draw</button>
          </div>
          <input
            ref={file}
            type="file"
            hidden
            accept=".json,application/json"
            onChange={(e) => {
              const selected = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (selected) readFile(selected);
            }}
          />
          <details>
            <summary>Paste a saved draw</summary>
            <label>
              Ticket from a file or agent
              <textarea
                rows={3}
                value={paste}
                onChange={(e) => {
                  setPaste(e.target.value);
                  warn("");
                }}
              />
            </label>
            <button onClick={() => openDraw(paste)}>Resume draw</button>
          </details>
        </>
      ) : (
        <>
          <div className="display">
            <h1 ref={heading} tabIndex={-1}>
              {groups ? "Teams" : "Speaking order"}
            </h1>
            <div
              className={turns.some((n) => n.length > 11) ? "long" : undefined}
              aria-live="polite"
              aria-atomic="true"
            >
              <div className="stage">
                {/* Reserve the tallest actual label, including wrapped text at zoom. */}
                {!groups &&
                  turns.map((name) => (
                    <span key={name} aria-hidden="true" className="measure">
                      <bdi>{name}</bdi>
                    </span>
                  ))}
                <b key={cursor}>
                  {groups ? (
                    groups.length + " teams"
                  ) : (
                    <bdi>{turns[cursor]}</bdi>
                  )}
                </b>
              </div>
              <div className="meter">
                {groups
                  ? turns.length + " people"
                  : pad(cursor + 1) + " / " + pad(turns.length)}
                <progress
                  value={groups ? 1 : cursor + 1}
                  max={groups ? 1 : turns.length}
                  aria-label="Speaking order progress"
                  hidden={!!groups}
                />
              </div>
            </div>
          </div>
          {!groups && (
            <div className="pair">
              <button disabled={!cursor} onClick={() => step(-1)}>
                ← Back
              </button>
              <button
                className="go"
                disabled={cursor === turns.length - 1}
                onClick={() => step(1)}
              >
                {cursor === turns.length - 1 ? "Last turn" : "Next →"}
              </button>
            </div>
          )}
          {!groups && (
            <div className="pair">
              <button onClick={() => stage(!present)}>
                {present ? "Exit stage" : "Present"}
              </button>
              <button
                disabled={cursor === turns.length - 1}
                onClick={() => {
                  const moved = operate({
                    ticket: encode(sheet),
                    action: "defer",
                    names: undefined,
                    teams: undefined,
                  });
                  if ("ticket" in moved) openDraw(moved.ticket);
                }}
              >
                Move to end
              </button>
            </div>
          )}
          {!present && (
            <>
              <div className="pair">
                <button
                  onClick={() => {
                    change({ ...sheet, result: undefined, cursor: 0 }, true);
                    requestAnimationFrame(() => input.current?.focus());
                  }}
                >
                  Edit list
                </button>
                <button onClick={copy}>
                  {groups ? "Copy teams" : "Copy order"}
                </button>
              </div>
              <div role="status">{note}</div>
              {manual && (
                <textarea
                  ref={copyBox}
                  readOnly
                  aria-label="Copy manually"
                  value={result.order}
                />
              )}
              <div className="pair">
                <button onClick={download}>Save draw</button>
                <button onClick={draw}>Shuffle again</button>
              </div>
              {ticket && (
                <div className="saved">
                  <label>
                    Download blocked? Copy this ticket and paste it into Spin
                    Draw to resume.
                    <textarea
                      readOnly
                      rows={2}
                      value={ticket}
                      onFocus={(e) => e.target.select()}
                    />
                  </label>
                </div>
              )}
              <div className="ticket">
                {groups ? (
                  groups.map((g) => (
                    <section key={g.name}>
                      <h2>{g.name}</h2>
                      <ul>
                        {g.members.map((person) => (
                          <li key={person}>
                            <bdi>{person}</bdi>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))
                ) : (
                  <ol>
                    {turns.map((person, i) => (
                      <li
                        key={person}
                        aria-current={cursor === i ? "step" : undefined}
                      >
                        <span aria-hidden="true">{pad(i + 1)}</span>
                        <bdi>{person}</bdi>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </>
          )}
        </>
      )}
      <footer>
        {present
          ? "Use the arrow keys to change speakers. Escape leaves the stage."
          : "Reloading clears the draw. Saved files and tickets include every name."}
      </footer>
    </main>
  );
}
