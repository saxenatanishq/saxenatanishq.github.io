import React, { useEffect, useRef, useState } from "react";
import { complete, run } from "../terminal/commands";
import { TERMINAL_OPEN_EVENT } from "../terminal/events";
import { applyTheme, getTheme, setVariant } from "../theme";
import { goTo } from "../navigation";
import { openMissMinutes } from "../missMinutes/events";

/**
 * TemPad Terminal: a pseudo shell that lives in the hero, always on.
 * On load it types `neofetch` by itself (skipped for reduced motion, where
 * the output just appears). ` or Ctrl/⌘+K anywhere jumps here (see
 * openTerminal). Command logic lives in src/terminal/commands.js; this file
 * renders output and performs the side effects commands ask for.
 */

const PROMPT = "variant@tva:~$";
const DEMO = "neofetch";
const SUGGESTIONS = ["help", "projects", "cd experience", "cat contact.txt", "ask hi"];

const BANNER = [{ text: "TemPad OS v3000 · type `help` or tap a command below", tone: "dim" }];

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
  const [lines, setLines] = useState(BANNER);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const history = useRef([]);
  const histIdx = useRef(0);
  const inputRef = useRef(null);
  const outputRef = useRef(null);
  const winRef = useRef(null);
  const demoTimer = useRef(null);

  const stopDemo = () => {
    if (demoTimer.current) {
      window.clearTimeout(demoTimer.current);
      demoTimer.current = null;
      setInput("");
    }
  };

  const focusPrompt = () => {
    if (inputRef.current) inputRef.current.focus({ preventScroll: true });
  };

  // Keep the newest output in view (scrolls the output box, not the page).
  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const perform = (effects) => {
    effects.forEach((fx) => {
      if (fx.type === "clear") setLines([]);
      else if (fx.type === "exit") inputRef.current && inputRef.current.blur();
      else if (fx.type === "theme") applyTheme(fx.value);
      else if (fx.type === "variant") setVariant(fx.on);
      else if (fx.type === "open") window.open(fx.url, "_blank", "noopener");
      else if (fx.type === "ask") openMissMinutes(fx.text);
      else if (fx.type === "go") window.setTimeout(() => goTo(fx.target), 250);
    });
  };

  const execute = async (cmd) => {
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
      setLines((l) => [...l, echo, { text: "fetching…", tone: "dim" }]);
      setBusy(true);
      result = await result;
      setBusy(false);
      setLines((l) => [...l.slice(0, -1), ...result.out]);
    } else {
      setLines((l) => [...l, echo, ...result.out]);
    }
    perform(result.effects);
  };

  // Effects below run once; they reach the latest helpers through this ref.
  const api = useRef(null);
  api.current = { execute, stopDemo, focusPrompt };

  // Jump here when asked (` / Ctrl+K, Miss Minutes, …).
  useEffect(() => {
    const onOpen = () => {
      api.current.stopDemo();
      if (winRef.current) winRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      api.current.focusPrompt();
    };
    window.addEventListener(TERMINAL_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(TERMINAL_OPEN_EVENT, onOpen);
  }, []);

  // Self-typing demo, once per page load.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      api.current.execute(DEMO);
      return undefined;
    }
    let i = 0;
    const type = () => {
      i += 1;
      setInput(DEMO.slice(0, i));
      if (i < DEMO.length) {
        demoTimer.current = window.setTimeout(type, 80);
      } else {
        demoTimer.current = window.setTimeout(() => {
          demoTimer.current = null;
          setInput("");
          api.current.execute(DEMO);
        }, 380);
      }
    };
    demoTimer.current = window.setTimeout(type, 900);
    return () => window.clearTimeout(demoTimer.current);
  }, []);

  const submit = () => {
    const cmd = input;
    setInput("");
    execute(cmd);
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

  return (
    <div
      className="term"
      ref={winRef}
      onClick={() => {
        // Clicking the screen focuses the prompt, unless text is selected.
        if (!window.getSelection().toString()) focusPrompt();
      }}
    >
      <div className="term-bar">
        <span className="term-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="term-title">tempad — terminal</span>
        <span className="term-kbd" aria-hidden="true">
          ` / ctrl k
        </span>
      </div>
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
            onFocus={stopDemo}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label="Terminal command"
          />
        </label>
      </div>
      <div className="term-suggest" aria-label="Try a command">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className="term-chip"
            onClick={(e) => {
              e.stopPropagation();
              stopDemo();
              execute(s);
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Terminal;
