"""Render a network-free reader and check the moderator workflow on synthetic data."""
import json
import sqlite3
import sys
import tempfile
from pathlib import Path
from time import perf_counter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from weekend import digest, run, summary, walk


def rehearse(root):
    stats, rows = run(root)
    path = root / "weekend.db"
    db = sqlite3.connect(path)
    assert len(rows) == 698 and all(row[0] != 2 for row in rows)
    assert walk({11: 21, 21: 11}, 11) == "cycle"
    # The reader receives IDs for credits, never a hidden title or a support URL.
    visible = {i for i, *_ in rows}
    assert {3, 66, 1} <= visible
    assert db.execute("select count(*) from apps where support like 'http:%' and state='listed'").fetchone() == (0,)
    reviews = db.execute("""select app, before, after, reviewer from reviews
                            where before in ('permission expansion','suspended','untrusted support URL')
                            order by app""").fetchall()
    assert any(reason == 'suspended' and state == 'listed' for _, reason, state, _ in reviews)
    assert any(reason == 'untrusted support URL' and state == 'hold' for _, reason, state, _ in reviews)
    # Simulate a new revision of an existing app. Persist its envelope separately
    # from the final chunk so a retry after a process exit has an idempotency key.
    db.executescript("""
        create table pending(key text primary key, envelope text);
        create table submitted(key text primary key, envelope text, body blob);
        create table support(app integer primary key, owner text, reason text);
    """)
    body = b'{"id":66,"version":2,"title":"Draw 1"}'
    key = "66/v2"
    envelope = dict(title="Draw 1", maker=66, tag="games", support="https://help.example.invalid/66",
                    sha256=digest(body), compatibility="reader 2", rights="synthetic",
                    parent=dict(id=65, version=1), permission=["none", "files"], cost=[0, 10])
    db.execute("insert into pending values(?,?)", (key, json.dumps(envelope)))
    db.commit()
    db.close()
    db = sqlite3.connect(path)

    def resume(chunk):
        saved, = db.execute("select envelope from pending where key=?", (key,)).fetchone()
        if digest(chunk) != json.loads(saved)["sha256"]:
            return "denied"
        with db:
            added = db.execute("insert or ignore into submitted values(?,?,?)", (key, saved, chunk))
            return "held" if added.rowcount else "already held"

    attempts = [resume(body[:-1]), resume(body), resume(body)]
    assert attempts == ["denied", "held", "already held"]
    assert db.execute("select count(*) from submitted").fetchone() == (1,)
    assert db.execute("select version from apps where id=66").fetchone() == (1,)
    times = []
    failures = [i for i in visible if i % 47 == 1]
    for i in failures:
        start = perf_counter()
        with db:
            db.execute("insert into support values(?,?,?)",
                       (i, "release engineer" if i % 2 else "support", "install failed"))
        times.append(1000 * (perf_counter() - start))
    assert len(times) == stats["install_failures"]
    assert db.execute("select count(*) from support where owner='release engineer'").fetchone()[0] == stats["escalations"]
    # A moderator can explain the hold without exposing the pending text in search.
    submitted = json.loads(db.execute("select envelope from submitted").fetchone()[0])
    assert submitted == envelope and submitted["permission"][0] != submitted["permission"][1]
    assert submitted["cost"][1] - submitted["cost"][0] == 10
    assert db.execute("select version from releases where app=65 and version=1").fetchone() == (1,)
    stats.update(held_revision=dict(reviewer="fixture reviewer 0", release=key,
                                   reason="Requests file access and adds 10 fixture units"),
                 ticket_routing_ms=summary(times), submission_attempts=attempts,
                 invalid_submissions=1, duplicate_submissions=0, review_example=next(
                     r for r in reviews if r[1] == 'permission expansion'))
    db.close()
    return stats, [[i, t, a, g, v, p, pv] for i, t, a, g, _, _, v, p, pv in rows]


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Enable Python assertions")
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as directory:
        stats, rows = rehearse(Path(directory))
    template = (HERE / "reader.html").read_text()
    data = json.dumps(rows).replace("<", r"\u003c")
    html = template.replace("/*RELEASES*/[]", data)
    (out / "index.html").write_text(html)
    stats["reader_bytes"] = len(html.encode())
    (out / "metrics.json").write_text(json.dumps(stats, indent=2) + "\n")
