// Member postcards belong to the profile owner, never to a reusable handle.
// png.ts is the MIT Guestbook validator at a332a106a8193a1b7381c8c871d0c165e21f3199.
import { sanitisePNG } from "./png.ts";
import { z } from "zod";
import { defineAppMethod } from "@fungi.computer/agar/backend-definition";
const handle = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,39}$/);
const id = z.string().uuid();
const list = z.strictObject({
  handle,
  review: z.boolean(),
  before: z.number().int().positive(),
});
const send = z.strictObject({
  handle,
  invite: id,
  author: z.string().trim().max(60),
  caption: z.string().trim().min(1).max(160),
  png: z.string().max(12000),
  consent: z.literal(true),
});
const change = z.strictObject({
  id,
  revision: z.number().int().positive(),
  action: z.enum(["approve", "reject", "feature", "withdraw"]),
});
const fail = (status: number, error: string) => ({ status, error });
const unavailable = () =>
  fail(404, "This guestbook is unavailable. Reopen the profile.");
const ok = (value: unknown) => ({ status: 200, data: JSON.stringify(value) });
const first = (sql: any, q: string, ...args: any[]) =>
  sql.exec(q, ...args).toArray()[0];
const exists = (sql: any, t: string) =>
  first(sql, "SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", t);
function init(sql: any) {
  sql.exec(
    "CREATE TABLE IF NOT EXISTS lk_invitations(owner TEXT PRIMARY KEY,handle TEXT,shown INTEGER,invite TEXT UNIQUE)",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS lk_postcards(seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT UNIQUE,owner TEXT,visitor TEXT,handle TEXT,author TEXT,caption TEXT,png TEXT,state TEXT,revision INTEGER,history TEXT)",
  );
  sql.exec(
    "CREATE INDEX IF NOT EXISTS lk_by_owner ON lk_postcards(owner,handle,seq)",
  );
}
async function run(sql: any, caller: any, op: string, p: any) {
  const actor = caller?.actor,
    me = actor?.memberId;
  if (
    caller?.workflow !== undefined ||
    actor?.kind !== "member" ||
    typeof me !== "string" ||
    !me.trim() ||
    !["member", "owner"].includes(caller.role)
  )
    return fail(403, "Sign in as a member.");
  const now = () => new Date().toISOString();
  if (op === "change") {
    if (!exists(sql, "lk_postcards")) return unavailable();
    const row = first(
      sql,
      "SELECT state,revision,history FROM lk_postcards WHERE id=? AND owner=?",
      p.id,
      me,
    );
    if (!row) return unavailable();
    const next: any = {
      pending: { approve: "approved", reject: "rejected" },
      approved: { feature: "featured", withdraw: "withdrawn" },
      featured: { withdraw: "withdrawn" },
    };
    const state = next[row.state]?.[p.action];
    if (!state || row.revision !== p.revision)
      return fail(409, "Refresh before reviewing this postcard.");
    const history = JSON.stringify([
      ...JSON.parse(row.history),
      [state, now()],
    ]);
    sql.exec(
      "UPDATE lk_postcards SET state=?,revision=revision+1,history=?,png=CASE WHEN ? IN ('rejected','withdrawn') THEN '' ELSE png END WHERE owner=? AND id=? AND revision=?",
      state,
      history,
      state,
      me,
      p.id,
      p.revision,
    );
    return ok({ state });
  }
  let png = "";
  if (op === "send" && p.png) {
    try {
      const bytes = Uint8Array.from(atob(p.png), (c) => c.charCodeAt(0));
      const clean = await sanitisePNG(bytes);
      png = btoa(String.fromCharCode(...clean.bytes));
      if (png.length > 12000) throw Error();
    } catch {
      return fail(400, "Choose a valid PNG up to 9,000 bytes.");
    }
  }
  // Resolve visibility after decoding. No asynchronous work between lookup and write.
  const profile =
    exists(sql, "lk_profiles") &&
    first(
      sql,
      "SELECT member,shownVersion FROM lk_profiles WHERE shownHandle=?",
      p.handle,
    );
  if (!profile) return unavailable();
  const owner = profile.member;
  if (op === "invite") {
    if (owner !== me) return unavailable();
    if (p.version !== profile.shownVersion) return unavailable();
    init(sql);
    if (!p.open) {
      sql.exec("DELETE FROM lk_invitations WHERE owner=?", me);
      return ok({});
    }
    sql.exec(
      "INSERT OR REPLACE INTO lk_invitations VALUES(?,?,?,?)",
      me,
      p.handle,
      profile.shownVersion,
      crypto.randomUUID(),
    );
    return ok({});
  }
  const invite =
    exists(sql, "lk_invitations") &&
    first(
      sql,
      "SELECT invite FROM lk_invitations WHERE owner=? AND handle=? AND shown=?",
      owner,
      p.handle,
      profile.shownVersion,
    )?.invite;
  if (op === "send") {
    if (!invite || invite !== p.invite) return unavailable();
    if (
      first(
        sql,
        "SELECT count(*) AS n FROM lk_postcards WHERE visitor=? AND owner=? AND state='pending'",
        me,
        owner,
      ).n >= 5
    )
      return fail(429, "Wait for a review before sending another postcard.");
    sql.exec(
      "INSERT INTO lk_postcards(id,owner,visitor,handle,author,caption,png,state,revision,history) VALUES(?,?,?,?,?,?,?,'pending',1,?)",
      crypto.randomUUID(),
      owner,
      me,
      p.handle,
      p.author,
      p.caption,
      png,
      JSON.stringify([["pending", now()]]),
    );
    return ok({});
  }
  if (p.review && owner !== me) return unavailable();
  const result: any = { mine: owner === me, invite: invite || "" };
  if (exists(sql, "lk_postcards")) {
    const fields = p.review
      ? "seq,id,author,caption,png,state,revision,history"
      : "seq,author,caption,png";
    const item = first(
      sql,
      "SELECT " +
        fields +
        " FROM lk_postcards WHERE owner=? AND handle=? AND seq<? " +
        (p.review ? "" : "AND state='featured' ") +
        "ORDER BY seq DESC LIMIT 1",
      owner,
      p.handle,
      p.before,
    );
    if (item) result.item = item;
  }
  return ok(result);
}
const method = (op: string, input: z.ZodType, description: string) =>
  defineAppMethod({
    description,
    hidden: true,
    effect: op === "list" ? "read" : "write",
    requires: [],
    input,
    output: z.strictObject({
      status: z.number().int(),
      data: z.string().optional(),
      error: z.string().optional(),
    }),
    handler: (p, context: any, caller) =>
      run(context.ctx.storage.sql, caller, op, input.parse(p)),
  });
export const guestMethods = {
  guestPage: method(
    "list",
    list,
    "Read a featured postcard or review your own guestbook.",
  ),
  inviteGuests: method(
    "invite",
    z.strictObject({
      handle,
      open: z.boolean(),
      version: z.number().int().positive(),
    }),
    "Accept member postcards on your visible profile.",
  ),
  submitPostcard: method("send", send, "Send a postcard for owner review."),
  reviewPostcard: method(
    "change",
    change,
    "Moderate a postcard in your own guestbook.",
  ),
};
