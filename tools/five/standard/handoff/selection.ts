export function selection(shareId: string, query: URLSearchParams) {
  if (
    query.get("app") !== shareId ||
    query.get("intent") !== "navigate" ||
    query.getAll("mode").length > 1
  )
    return null;
  const key = query.has("artwork") ? "artwork" : "board";
  if (
    ["app", "intent", key].some((field) => query.getAll(field).length !== 1) ||
    [...query.keys()].some(
      (field) => !["app", "intent", key, "mode"].includes(field),
    )
  )
    return null;
  const value = query.get(key);
  if (!value || value.length > 520) return null;
  const ids = value.split(",");
  if (
    (key === "artwork" ? ids.length !== 1 : ids.length < 2 || ids.length > 4) ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !/^[a-z0-9][a-z0-9-]{0,127}$/.test(id))
  )
    return null;
  return { key, value };
}
