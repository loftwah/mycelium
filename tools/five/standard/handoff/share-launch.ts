import { selection } from "./selection.ts";
/** Optional standalone host adapter for a registered Share installation. */
export function shareLaunch(shareId: string, browser: Window) {
  let checked = false;
  return async () => {
    if (checked) return null;
    checked = true;
    const address = new URL(browser.location.href);
    if (address.pathname !== "/apps/tourtois/") return null;
    const query = address.searchParams;
    const item = selection(shareId, query);
    if (!item) return null;
    const { key, value } = item;
    for (const field of ["app", "intent", key]) query.delete(field);
    browser.history.replaceState(browser.history.state, "", address.href);
    return {
      appId: shareId,
      intent: { kind: "navigate" as const, params: [{ key, value }] },
    };
  };
}
