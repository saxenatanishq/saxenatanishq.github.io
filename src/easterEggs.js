import { useEffect } from "react";
import { isVariant, setVariant } from "./theme";

// Konami code, or typing "loki" anywhere outside a text field, toggles
// Variant mode. Miss Minutes announces it (see MissMinutesDock.js).
const KONAMI = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
];
const WORD = "loki";

export const toggleNexusEvent = () => setVariant(!isVariant());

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
