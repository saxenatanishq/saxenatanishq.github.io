import { useEffect } from "react";
import { isVariant, setVariant } from "./theme";
import { openMissMinutes } from "./missMinutes/events";

// Konami code, or typing "loki" anywhere outside a text field, toggles
// Variant mode and Miss Minutes reports the nexus event.
const KONAMI = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
];
const WORD = "loki";

export const toggleNexusEvent = () => {
  const on = !isVariant();
  setVariant(on);
  openMissMinutes(
    undefined,
    on
      ? "Nexus event detected! A variant's loose on the timeline. I've switched y'all to Variant mode. Do it again (or type `theme tva` in the terminal) to set things right."
      : "Phew. Timeline restored. For all time. Always."
  );
};

export function useEasterEggs() {
  useEffect(() => {
    let keys = [];
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      keys = [...keys, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length);
      if (
        KONAMI.every((k, i) => keys[i] === k) ||
        keys.slice(-WORD.length).join("") === WORD
      ) {
        keys = [];
        toggleNexusEvent();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
