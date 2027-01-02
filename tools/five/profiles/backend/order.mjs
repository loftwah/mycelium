// A suggestion is a permutation of the shown cards, never a profile patch.
const format = "linkarooie.card-order/1";

export function proposedOrder(profile, order) {
  const shown = profile.cards.filter((card) => card.status === "published");
  const byId = new Map(shown.map((card) => [card.id, card]));
  if (
    !Array.isArray(order) ||
    order.length < 2 ||
    order.length !== shown.length ||
    new Set(order).size !== shown.length ||
    order.some((id) => !byId.has(id))
  )
    throw Error("Include every published card exactly once.");
  let index = 0;
  const moves = [];
  const cards = profile.cards.map((card, position) => {
    if (card.status !== "published") return card;
    const next = byId.get(order[index++]);
    if (next !== card)
      moves.push({
        from: profile.cards.indexOf(next) + 1,
        to: position + 1,
        title: next.title,
        url: next.url,
      });
    return next;
  });
  if (!moves.length) throw Error("The cards are already in that order.");
  return { cards, moves };
}

export function suggestOrder(row, input) {
  if (row.status !== 200) return row;
  if (row.version !== input.version)
    return {
      status: 409,
      error: "Read the current profile before suggesting an order.",
    };
  const profile = JSON.parse(row.document);
  try {
    const { moves } = proposedOrder(profile, input.order);
    return {
      status: 200,
      proposal: JSON.stringify({
        format,
        handle: profile.config.handle,
        version: row.version,
        order: input.order,
      }),
      moves: moves.map(({ from, to }) => ({ from, to })),
    };
  } catch (e) {
    return { status: 400, error: e.message };
  }
}

export function reviewOrder(text, state) {
  if (typeof text !== "string" || text.length > 4096)
    throw Error("Use a card order up to 4,096 characters.");
  let input;
  try {
    input = JSON.parse(text);
  } catch {
    throw Error("Paste the complete card order as JSON.");
  }
  if (
    input?.format !== format ||
    Object.keys(input).sort().join(",") !== "format,handle,order,version"
  )
    throw Error(
      "Use a Linkarooie card order. Profile edits need a separate review.",
    );
  if (
    !state.profile ||
    !state.shownHandle ||
    state.shownHandle !== input.handle ||
    state.shownVersion !== input.version ||
    state.version !== input.version
  )
    throw Error(
      "This order needs the same profile and revision that readers can see.",
    );
  return proposedOrder(state.profile, input.order);
}
