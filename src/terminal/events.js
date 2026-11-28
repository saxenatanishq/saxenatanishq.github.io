// Lets any component (header button, Miss Minutes, easter eggs) open the
// TemPad terminal without importing it.
export const TERMINAL_OPEN_EVENT = "site:terminal-open";

export const openTerminal = () =>
  window.dispatchEvent(new CustomEvent(TERMINAL_OPEN_EVENT));
