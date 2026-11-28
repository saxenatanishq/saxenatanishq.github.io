import React, { useCallback, useEffect, useRef, useState } from "react";
import { complete, run } from "../terminal/commands";
import { TERMINAL_OPEN_EVENT } from "../terminal/events";
import { applyTheme, getTheme } from "../theme";

/**
 * TemPad Terminal: a CRT-styled pseudo shell that overlays the page.
 * Opens with ` or Ctrl/⌘+K (or the header >_ button), closes with Esc.
 * Command logic lives in src/terminal/commands.js; this file only renders
 * output and performs the side effects commands ask for.
 */

const PROMPT = "variant@tva:~$";

const BANNER = [
  { text: "TIME VARIANCE AUTHORITY — TEMPAD OS v3000", tone: "accent" },
  { text: "Session authorized. Type `help` to begin, `exit` to close.", tone: "dim" },
];

const isTypingTarget = (el) =>
  el &&
  (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);

// Navigate to a homepage section or the Blogs route via the existing hash
// routing in App.js.
const goTo = (target) => {
  if (target === "home") {
    if (window.location.hash.startsWith("#/")) window.location.hash = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const hash = target === "blogs" ? "#/blogs" : "#" + target;
  if (window.location.hash === hash) {
    const el = document.getElementById(target);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    window.location.hash = hash;
  }
};

// How many monospace characters fit on one output line right now.
const measureCols = (el) => {
  if (!el) return 80;
  const probe = document.createElement("span");
  probe.textContent = "0".repeat(20);
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
  el.appendChild(probe);
  const charWidth = probe.getBoundingClientRect().width / 20;
  el.removeChild(probe);
  const style = window.getComputedStyle(el);
  const inner =
    el.clientWidth -
    parseFloat(style.paddingLeft || 0) -
    parseFloat(style.paddingRight || 0);
  return charWidth > 0 ? Math.floor(inner / charWidth) : 80;
};

const Line = ({ line }) => {
  const { text, tone, href } = typeof line === "string" ? { text: line } : line;
  const cls = "term-line" + (tone ? " term-" + tone : "");
  if (href) {
    return (
      <div className={cls}>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {text}
        </a>
      </div>
    );
  }
  return <div className={cls}>{text}</div>;
};

const Terminal = () => {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState(BANNER);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const history = useRef([]);
  const histIdx = useRef(0);
  const inputRef = useRef(null);
  const outputRef = useRef(null);
  const lastFocus = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  // Global shortcuts + the open event from other components.
  useEffect(() => {
    const onKey = (e) => {
      const toggleKey =
        (e.key === "k" && (e.ctrlKey || e.metaKey)) ||
        (e.key === "`" && !e.ctrlKey && !e.metaKey && !e.altKey);
      if (toggleKey && (e.key !== "`" || !isTypingTarget(e.target) || open)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(TERMINAL_OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(TERMINAL_OPEN_EVENT, onOpen);
    };
  }, [open]);

  // Focus management + scroll lock while open.
  useEffect(() => {
    if (!open) return undefined;
    lastFocus.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current && inputRef.current.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      const el = lastFocus.current;
      if (el && typeof el.focus === "function") el.focus();
    };
  }, [open]);

  // Keep the newest output in view.
  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, open]);

  const perform = (effects) => {
    effects.forEach((fx) => {
      if (fx.type === "clear") setLines([]);
      else if (fx.type === "exit") setOpen(false);
      else if (fx.type === "theme") applyTheme(fx.value);
      else if (fx.type === "open") window.open(fx.url, "_blank", "noopener");
      else if (fx.type === "go") {
        // Let the message render for a beat, then step through the door.
        window.setTimeout(() => {
          setOpen(false);
          goTo(fx.target);
        }, 350);
      }
    });
  };

  const submit = async () => {
    const cmd = input;
    setInput("");
    const echo = { text: PROMPT + " " + cmd, tone: "cmd" };
    if (!cmd.trim()) {
      setLines((l) => [...l, echo]);
      return;
    }
    history.current = [...history.current, cmd.trim()];
    histIdx.current = history.current.length;

    let result = run(cmd, {
      history: history.current,
      theme: getTheme(),
      cols: measureCols(outputRef.current),
    });
    if (result && typeof result.then === "function") {
      setLines((l) => [...l, echo, { text: "querying the Time Stream…", tone: "dim" }]);
      setBusy(true);
      result = await result;
      setBusy(false);
      setLines((l) => [...l.slice(0, -1), ...result.out]);
    } else {
      setLines((l) => [...l, echo, ...result.out]);
    }
    perform(result.effects);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!busy) submit();
    } else if (e.key === "Tab") {
      e.preventDefault();
      const { value, options } = complete(input);
      setInput(value);
      if (options.length) {
        setLines((l) => [
          ...l,
          { text: PROMPT + " " + input, tone: "cmd" },
          options.join("   "),
        ]);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (histIdx.current > 0) {
        histIdx.current -= 1;
        setInput(history.current[histIdx.current]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx.current < history.current.length) {
        histIdx.current += 1;
        setInput(history.current[histIdx.current] || "");
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  if (!open) return null;

  return (
    <div className="term-backdrop" onMouseDown={close}>
      <div
        className="term-window"
        role="dialog"
        aria-modal="true"
        aria-label="TemPad terminal"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={() => {
          // Clicking the screen focuses the prompt, unless text is selected.
          if (!window.getSelection().toString()) inputRef.current.focus();
        }}
      >
        <div className="term-titlebar">
          <span>TEMPAD // TERMINAL</span>
          <button
            type="button"
            className="term-close"
            onClick={close}
            aria-label="Close terminal"
          >
            ×
          </button>
        </div>
        <div className="term-screen">
          <div className="tva-screen-glow" />
          <div className="tva-scanlines" />
          <div className="tva-grain" />
          <div className="tva-vignette" />
          <div className="term-output" ref={outputRef} aria-live="polite">
            {lines.map((line, i) => (
              <Line key={i} line={line} />
            ))}
            <label className="term-prompt">
              <span className="term-ps1">{PROMPT}</span>
              <input
                ref={inputRef}
                className="term-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Terminal command"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terminal;
