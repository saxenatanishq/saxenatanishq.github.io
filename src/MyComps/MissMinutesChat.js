import React, { useEffect, useRef, useState } from "react";
import { GREETING, TOUR, reply } from "../missMinutes/brain";
import { MM_OPEN_EVENT } from "../missMinutes/events";
import { openTerminal } from "../terminal/events";
import { goTo } from "../navigation";

/**
 * Miss Minutes' chat: a small plain panel in the corner. Opened by clicking
 * her beside the TemPad, the small launcher button (shown once you scroll
 * past the hero), or the terminal's `ask` command. Answers come from
 * src/missMinutes/brain.js — no server.
 */

const LAUNCHER_SCROLL_Y = 420;

const MissMinutesChat = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ from: "mm", ...GREETING }]);
  const [input, setInput] = useState("");
  const [tourStep, setTourStep] = useState(-1);
  const [showLauncher, setShowLauncher] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const askRef = useRef(null);

  const say = (msg) => setMessages((m) => [...m, { from: "mm", ...msg }]);

  const showTourStep = (i) => {
    setTourStep(i);
    const step = TOUR[i];
    if (step.target !== "terminal") goTo(step.target);
    const last = i === TOUR.length - 1;
    say({
      text: `(${i + 1}/${TOUR.length}) ${step.text}`,
      chips: last
        ? [
            { label: "Open terminal", action: { type: "terminal" } },
            { label: "Done", action: { type: "end-tour" } },
          ]
        : [
            { label: "Next →", action: { type: "tour-next" } },
            { label: "End tour", action: { type: "end-tour" } },
          ],
    });
  };

  const perform = (action) => {
    if (action.type === "go") goTo(action.target);
    else if (action.type === "open") window.open(action.url, "_blank", "noopener");
    else if (action.type === "terminal") {
      setOpen(false);
      openTerminal();
    } else if (action.type === "tour") showTourStep(0);
    else if (action.type === "tour-next") showTourStep(Math.min(tourStep + 1, TOUR.length - 1));
    else if (action.type === "end-tour") {
      setTourStep(-1);
      say({ text: "Alright, I'll be right here if you need me." });
    }
  };

  const ask = (question) => {
    const q = question.trim();
    if (!q) return;
    setMessages((m) => [...m, { from: "you", text: q }]);
    const r = reply(q);
    say({ text: r.text, chips: r.chips });
    (r.actions || []).forEach(perform);
    if (r.live) {
      r.live()
        .then((text) => say({ text }))
        .catch(() => {});
    }
  };
  askRef.current = ask;

  // Open requests from elsewhere, optionally with a question.
  useEffect(() => {
    const onOpen = (e) => {
      setOpen(true);
      const { question, say: line } = e.detail || {};
      if (question) askRef.current(question);
      if (line) setMessages((m) => [...m, { from: "mm", text: line }]);
    };
    window.addEventListener(MM_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(MM_OPEN_EVENT, onOpen);
  }, []);

  // Launcher appears once Miss Minutes beside the TemPad is out of view.
  useEffect(() => {
    const onScroll = () =>
      setShowLauncher(
        window.scrollY > LAUNCHER_SCROLL_Y || window.location.hash.startsWith("#/")
      );
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    inputRef.current && inputRef.current.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  const latestChips = messages[messages.length - 1].chips || [];

  if (!open) {
    return showLauncher ? (
      <button
        type="button"
        className="mmc-launcher"
        onClick={() => setOpen(true)}
        aria-label="Ask Miss Minutes"
        title="Ask Miss Minutes"
      >
        <i className="fa-regular fa-clock" aria-hidden="true" />
      </button>
    ) : null;
  }

  return (
    <section className="mmc-panel" aria-label="Miss Minutes chat">
      <div className="mmc-head">
        <span>Miss Minutes</span>
        <button
          type="button"
          className="term-close"
          onClick={() => setOpen(false)}
          aria-label="Close chat"
        >
          esc
        </button>
      </div>

      <div className="mmc-list" ref={listRef} aria-live="polite">
        {messages.map((m, i) => (
          <p key={i} className={m.from === "mm" ? "mmc-msg mmc-mm" : "mmc-msg mmc-you"}>
            {m.text}
          </p>
        ))}
        {latestChips.length > 0 && (
          <div className="mmc-chips">
            {latestChips.map((c) => (
              <button
                key={c.label}
                type="button"
                className="mmc-chip"
                onClick={() => (c.action ? perform(c.action) : ask(c.ask))}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        className="mmc-form"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
          setInput("");
        }}
      >
        <input
          ref={inputRef}
          className="mmc-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about projects, skills, contact…"
          aria-label="Ask Miss Minutes"
          autoComplete="off"
        />
      </form>
    </section>
  );
};

export default MissMinutesChat;
