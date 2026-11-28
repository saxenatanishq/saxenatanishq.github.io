// Open Miss Minutes' chat from anywhere (her figure, the floating button,
// the terminal's `ask` command). `question` is optional.
export const MM_OPEN_EVENT = "site:miss-minutes-open";

export const openMissMinutes = (question) =>
  window.dispatchEvent(new CustomEvent(MM_OPEN_EVENT, { detail: { question } }));
