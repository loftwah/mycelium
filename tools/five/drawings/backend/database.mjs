// One current snapshot and a previous version for the authenticated member.
// Keep a tombstone revision after removal so an old tab cannot recreate it.
export function execute(sql, caller, method, input) {
  const actor = caller?.actor;
  if (
    caller?.workflow !== undefined ||
    actor?.kind !== "member" ||
    !["member", "owner"].includes(caller.role) ||
    typeof actor.memberId !== "string" ||
    !actor.memberId.trim()
  )
    return { status: 403 };
  const id = actor.memberId;
  const read = method === "openDrawing",
    save = method === "saveDrawing";
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    (!read && !save && method !== "clearDrawing") ||
    Object.keys(input).sort().join(",") !==
      (read ? "previous" : save ? "data,version" : "version") ||
    (read
      ? typeof input.previous !== "boolean"
      : !Number.isSafeInteger(input.version) ||
        input.version < 0 ||
        input.version >= Number.MAX_SAFE_INTEGER - 1)
  )
    return { status: 400 };
  if (
    save &&
    (typeof input.data !== "string" ||
      input.data.length < 4 ||
      input.data.length > 60000 ||
      input.data.length % 4 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(input.data))
  )
    return { status: 400 };
  const first = (q, ...args) => sql.exec(q, ...args).toArray()[0];
  const exists = first(
    "SELECT 1 FROM sqlite_master WHERE type='table' AND name='drawing_snapshots'",
  );
  const row =
    exists &&
    first(
      "SELECT version,current_data,prior_data FROM drawing_snapshots WHERE member=?",
      id,
    );
  const version = row?.version ?? 0;
  if (read)
    return {
      status: 200,
      version,
      data: (input.previous ? row?.prior_data : row?.current_data) ?? null,
      previous: !!row?.prior_data,
    };
  if (version !== input.version) return { status: 409 };
  if (!exists)
    sql.exec(
      "CREATE TABLE drawing_snapshots(member TEXT PRIMARY KEY, version INTEGER NOT NULL, current_data TEXT, prior_data TEXT)",
    );
  const result = first(
    "INSERT INTO drawing_snapshots(member,version,current_data,prior_data) VALUES(?,?,?,NULL) ON CONFLICT(member) DO UPDATE SET version=excluded.version, prior_data=CASE WHEN excluded.current_data IS NULL THEN NULL ELSE drawing_snapshots.current_data END, current_data=excluded.current_data WHERE drawing_snapshots.version=? RETURNING version",
    id,
    version + 1,
    save ? input.data : null,
    version,
  );
  return result
    ? {
        status: 200,
        version: result.version,
        previous: save && !!row?.current_data,
      }
    : { status: 409 };
}
