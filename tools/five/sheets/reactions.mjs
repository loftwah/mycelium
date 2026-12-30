// Keep reactions private to one signed-in member. The archive edition supplies
// the authoritative revision for each visible ID. Never reuse a vote on new art.
export function reactions(sql, caller, archive, write, input) {
  const who = caller?.actor?.memberId;
  if (
    caller?.workflow !== undefined ||
    caller?.actor?.kind !== "member" ||
    !["owner", "member"].includes(caller.role) ||
    typeof who !== "string" ||
    !who.trim()
  )
    return { status: 403 };
  const rows = (query, ...args) => sql.exec(query, ...args).toArray();
  if (
    !rows(
      "SELECT 1 FROM sqlite_master WHERE type='table' AND name='art_votes_version'",
    ).length
  ) {
    if (!write) return { status: 200, version: 0, items: [] };
    sql.exec(
      "CREATE TABLE IF NOT EXISTS art_votes(member TEXT,id TEXT,revision TEXT,liked INTEGER,less INTEGER,PRIMARY KEY(member,id))",
    );
    sql.exec(
      "CREATE TABLE IF NOT EXISTS art_votes_version(member TEXT PRIMARY KEY,version INTEGER)",
    );
  }
  const version =
    rows("SELECT version FROM art_votes_version WHERE member=?", who)[0]
      ?.version ?? 0;
  if (
    (write || input.after || input.version !== undefined) &&
    input.version !== version
  )
    return { status: 409 };
  if (!write) {
    const page = rows(
      "SELECT id,revision,liked,less FROM art_votes WHERE member=? AND id>? ORDER BY id LIMIT 65",
      who,
      input.after ?? "",
    );
    const items = page
      .slice(0, 64)
      .filter((x) => archive.get(x.id) === x.revision)
      .map((x) => ({
        id: x.id,
        revision: x.revision,
        liked: !!x.liked,
        less: !!x.less,
      }));
    return {
      status: 200,
      version,
      items,
      ...(page.length > 64 ? { after: page[63].id } : {}),
    };
  }
  const { id, revision, liked, less } = input;
  if (!archive.has(id) || archive.get(id) !== revision) return { status: 409 };
  if (!liked && !less)
    sql.exec("DELETE FROM art_votes WHERE member=? AND id=?", who, id);
  else
    sql.exec(
      "INSERT OR REPLACE INTO art_votes VALUES(?,?,?,?,?)",
      who,
      id,
      revision,
      Number(liked),
      Number(less),
    );
  sql.exec(
    "INSERT OR REPLACE INTO art_votes_version VALUES(?,?)",
    who,
    version + 1,
  );
  return { status: 200, version: version + 1 };
}
