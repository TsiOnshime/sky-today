/** Cards tied to a form of violence appear only when she chose it. */
export const visibleCards = (cards, forms) => cards.filter((c) => !c.onlyForm || forms.includes(c.onlyForm));
