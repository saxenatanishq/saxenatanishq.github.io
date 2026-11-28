import React, { useEffect, useRef, useState } from "react";
import { GREETING, TOUR, reply } from "../missMinutes/brain";
import { MM_OPEN_EVENT } from "../missMinutes/events";
import { openTerminal } from "../terminal/events";
import { goTo } from "../navigation";
import MissMinutes from "./MissMinutes";

/**
 * Miss Minutes, the site guide. She stands in the bottom-right corner
 * (bobbing, and hopping when she talks); clicking her opens a chat panel
 * where she peeks over the top edge. During the tour, or whenever an answer
 * takes you somewhere, she does a little walk. Answers come from
 * src/missMinutes/brain.js, with no server. All motion is CSS (.mm-motion)
 * and is off for reduced motion.
 */

const REPLY_DELAY_MS = 450; // "typing…" before she answers
const MOOD_MS = 1100; // how long a hop / walk lasts
const NUDGE_DELAY_MS = 2500;
const NUDGE_SHOW_MS = 9000;
const NUDGE_KEY = "mm-nudged";

const seenNudge = () => {
  try {
    return sessionStorage.getItem(NUDGE_KEY) === "1";
  } catch (e) {
    return true;
  }
};

const markNudged = () => {
  try {
    sessionStorage.setItem(NUDGE_KEY, "1");
  } catch (e) {
    /* storage blocked: the nudge just shows again next load */
  }
};

// The drawing, scaled down, inside a wrapper that carries her moves.
const Figure = ({ mood, moodKey, variant }) => (
  <span className={"mm-figure mm-figure--" + variant} aria-hidden="true">
    <span className={"mm-motion is-" + mood} key={moodKey}>
      <span className="mm-scale">
        <MissMinutes />
      </span>
    </span>
  </span>
);

const MissMinutesChat = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ from: "mm", ...GREETING }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [tourStep, setTourStep] = useState(-1);
  const [mood, setMood] = useState({ name: "idle", key: 0 });
  const [nudge, setNudge] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const moodTimer = useRef(null);
  const api = useRef(null);

  const move = (name) => {
    window.clearTimeout(moodTimer.current);
    setMood((m) => ({ name, key: m.key + 1 }));
    moodTimer.current = window.setTimeout(
      () => setMood((m) => ({ name: "idle", key: m.key + 1 })),
      MOOD_MS
    );
  };

  const say = (msg, how = "talk") => {
    setMessages((m) => [...m, { from: "mm", ...msg }]);
    move(how);
  };

  const showTourStep = (i) => {
    setTourStep(i);
    const step = TOUR[i];
    if (step.target !== "terminal") goTo(step.target);
    const last = i === TOUR.length - 1;
    say(
      {
        text: `${i + 1}/${TOUR.length} · ${step.text}`,
        chips: last
          ? [
              { label: "Jump to the terminal", action: { type: "terminal" } },
              { label: "Done", action: { type: "end-tour" } },
            ]
          : [
              { label: "Next →", action: { type: "tour-next" } },
              { label: "End tour", action: { type: "end-tour" } },
            ],
      },
      "walk"
    );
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
    setTyping(true);
    window.setTimeout(() => {
      const r = reply(q);
      setTyping(false);
      const goes = (r.actions || []).some((a) => a.type === "go");
      say({ text: r.text, chips: r.chips }, goes ? "walk" : "talk");
      (r.actions || []).forEach(perform);
      if (r.live) {
        r.live()
          .then((text) => say({ text }))
          .catch(() => {});
      }
    }, REPLY_DELAY_MS);
  };
  api.current = { ask, say };

  const openChat = () => {
    setNudge(false);
    markNudged();
    setOpen(true);
  };

  // Open requests from elsewhere, optionally with a question or a line.
  useEffect(() => {
    const onOpen = (e) => {
      setNudge(false);
      setOpen(true);
      const { question, say: line } = e.detail || {};
      if (question) api.current.ask(question);
      if (line) api.current.say({ text: line });
    };
    window.addEventListener(MM_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(MM_OPEN_EVENT, onOpen);
  }, []);

  // One small "need a hand?" bubble per session.
  useEffect(() => {
    if (seenNudge()) return undefined;
    const show = window.setTimeout(() => {
      setNudge(true);
      markNudged();
    }, NUDGE_DELAY_MS);
    const hide = window.setTimeout(() => setNudge(false), NUDGE_DELAY_MS + NUDGE_SHOW_MS);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(moodTimer.current), []);

  useEffect(() => {
    if (!open) return undefined;
    if (inputRef.current) inputRef.current.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  const latestChips = typing ? [] : messages[messages.length - 1].chips || [];

  if (!open) {
    return (
      <div className="mm-dock">
        {nudge && (
          <button type="button" className="mm-nudge" onClick={openChat}>
            Hey y'all! Need a hand finding something?
          </button>
        )}
        <button
          type="button"
          className="mm-dock-btn"
          onClick={openChat}
          aria-label="Talk to Miss Minutes"
          title="Talk to Miss Minutes"
        >
          <Figure mood={mood.name} moodKey={mood.key} variant="dock" />
        </button>
      </div>
    );
  }

  return (
    <section className="mmc" aria-label="Miss Minutes chat">
      <div className="mmc-head">
        <Figure mood={mood.name} moodKey={mood.key} variant="head" />
        <div className="mmc-id">
          <p className="mmc-name">Miss Minutes</p>
          <p className="mmc-status">
            <span className="mmc-online" aria-hidden="true" />
            TVA guide · {typing ? "typing…" : "online"}
          </p>
        </div>
        <button
          type="button"
          className="mmc-close"
          onClick={() => setOpen(false)}
          aria-label="Close chat"
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      </div>

      <div className="mmc-list" ref={listRef} aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={"mmc-row " + (m.from === "mm" ? "is-mm" : "is-you")}>
            <p className="mmc-msg">{m.text}</p>
          </div>
        ))}
        {typing && (
          <div className="mmc-row is-mm">
            <p className="mmc-msg mmc-typing" aria-label="Miss Minutes is typing">
              <i />
              <i />
              <i />
            </p>
          </div>
        )}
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
          placeholder="Ask about projects, experience, contact…"
          aria-label="Ask Miss Minutes"
          autoComplete="off"
        />
        <button type="submit" className="mmc-send" aria-label="Send" disabled={!input.trim()}>
          <i className="fa-solid fa-arrow-up" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
};

export default MissMinutesChat;
