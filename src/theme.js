// Theme helpers shared by the header toggle and the TemPad terminal.
// The initial theme is set before first paint by the inline script in
// public/index.html; this module only handles switching afterwards.

export const THEME_EVENT = "site:themechange";

export const getTheme = () =>
  document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";

let transitionTimer = null;

export function applyTheme(next) {
  const root = document.documentElement;
  root.setAttribute("data-theme", next);
  try {
    localStorage.setItem("theme", next);
  } catch (e) {
    /* private mode — theme still applies for this session */
  }

  // Brief, subtle color fade while the theme switches.
  root.classList.add("theme-transition");
  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(() => {
    root.classList.remove("theme-transition");
  }, 300);

  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: next }));
}
