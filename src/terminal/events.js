// Lets anything (keyboard shortcut, Miss Minutes, easter eggs) jump to the
// TemPad terminal in the hero without importing it. From another route
// (e.g. #/blogs) it goes home first, then asks once the hero has mounted.
export const TERMINAL_OPEN_EVENT = "site:terminal-open";

const fire = () => window.dispatchEvent(new CustomEvent(TERMINAL_OPEN_EVENT));

export const openTerminal = () => {
  if (window.location.hash.startsWith("#/")) {
    window.location.hash = "";
    window.setTimeout(fire, 120);
  } else {
    fire();
  }
};

const isTypingTarget = (el) =>
  el &&
  (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);

// Global shortcut handler: ` (outside text fields) or Ctrl/⌘+K.
export const onTerminalShortcut = (e) => {
  const ctrlK = e.key === "k" && (e.ctrlKey || e.metaKey);
  const tick = e.key === "`" && !e.ctrlKey && !e.metaKey && !e.altKey && !isTypingTarget(e.target);
  if (ctrlK || tick) {
    e.preventDefault();
    openTerminal();
  }
};
