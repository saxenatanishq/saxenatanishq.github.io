// Open Miss Minutes' chat from anywhere (her figure, the floating button,
// the terminal's `ask` command). `question` is optional; `say` makes her
// say a line herself (used by easter eggs).
export const MM_OPEN_EVENT = "site:miss-minutes-open";

export const openMissMinutes = (question, say) =>
  window.dispatchEvent(new CustomEvent(MM_OPEN_EVENT, { detail: { question, say } }));
