import React, { useEffect, useRef, useState } from "react";
import { cachedJSON } from "../lib/cachedJSON";
import { CONTACT } from "../data/profile";
import { openMissMinutes } from "../missMinutes/events";
import { openTerminal } from "../terminal/events";
import { toggleNexusEvent } from "../easterEggs";
import { goTo } from "../navigation";

/**
 * The TVA TemPad: a handheld device in CSS 3D (styles/tempad.css).
 * A metal body with real thickness (stacked layers), an orange grid screen
 * with the four TemPad apps on the left and the variant file on the right.
 * It tilts toward the pointer while a glare slides across the glass, and
 * floats gently when idle. The apps are real buttons:
 *   Time Door → the terminal, Miss Minutes → her chat,
 *   Settings → TVA / Variant mode, Directory → projects.
 * The file cycles 3 frozen screens (+ a live one) every ~5.5s.
 */
const SCREENS = [
  [
    { label: "DESIGNATION", value: "TSQ1130" },
    { label: "NAME", value: "TANISHQ SAXENA" },
    { label: "CURRENT TIMELINE", value: "2026" },
    { label: "LOCATION", value: "EARTH-616" },
  ],
  [
    { label: "AFFILIATION", value: "IIT KHARAGPUR" },
    { label: "DEPARTMENT", value: "COMPUTER SCIENCE" },
    { label: "STATUS", value: "ACTIVE" },
    { label: "NEXUS EVENTS", value: "████████░░" },
  ],
  [
    { label: "THREAT LEVEL", value: "LOW" },
    { label: "TEMPORAL INTEGRITY", value: "98.7%" },
    { label: "VARIANT STATUS", value: "STABLE" },
    { label: "TIMELINE STATUS", value: "AUTHORIZED" },
  ],
];

// A 4th screen with live readings (Codeforces + GitHub), added once the
// public APIs answer. The three screens above stay frozen on purpose.
const fetchLiveScreen = () =>
  Promise.allSettled([
    cachedJSON(`https://codeforces.com/api/user.info?handles=${CONTACT.codeforcesHandle}`),
    cachedJSON(`https://api.github.com/users/${CONTACT.githubUser}`),
  ]).then(([cf, gh]) => {
    const u = cf.status === "fulfilled" ? cf.value.result[0] : null;
    const g = gh.status === "fulfilled" ? gh.value : null;
    if (!u && !g) return null;
    return [
      { label: "CODEFORCES", value: u ? u.rank.toUpperCase() : "—" },
      { label: "RATING", value: u ? String(u.rating) : "—" },
      { label: "PUBLIC REPOS", value: g ? String(g.public_repos) : "—" },
      { label: "SIGNAL", value: "LIVE" },
    ];
  });

const CYCLE_MS = 5500;
const LAYERS = 10; // body thickness, 1.5px per layer

// Line icons in the TemPad's style; stroke follows the screen color.
const Icon = ({ name }) => {
  const common = {
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  if (name === "door")
    return (
      <svg {...common}>
        <rect x="9" y="3" width="14" height="26" />
        <path d="M12 6h8v20h-8z" />
        <circle cx="17.5" cy="16" r="0.8" fill="currentColor" />
      </svg>
    );
  if (name === "mm")
    return (
      <svg {...common}>
        <circle cx="16" cy="12" r="8" />
        <circle cx="13.2" cy="10.5" r="1.4" />
        <circle cx="18.8" cy="10.5" r="1.4" />
        <path d="M12.5 14.5q3.5 3 7 0" />
        <path d="M13 20l-1.5 9M19 20l1.5 9M8 12l-4 3M24 12l4-4" />
      </svg>
    );
  if (name === "gear")
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="9" strokeWidth="4" strokeDasharray="3.5 3.57" />
        <circle cx="16" cy="16" r="6.4" />
        <circle cx="16" cy="16" r="2.6" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M3 9V26h26V11H15l-3-3H3z" />
      <path d="M3 13h26" />
    </svg>
  );
};

const APPS = [
  { id: "door", label: "TIMEDOOR", title: "Time Door: jump to the terminal", run: openTerminal },
  { id: "mm", label: "MISS MINUTES", title: "Miss Minutes: open her chat", run: () => openMissMinutes() },
  { id: "gear", label: "SETTINGS", title: "Settings: switch TVA / Variant mode", run: toggleNexusEvent },
  { id: "dir", label: "DIRECTORY", title: "Directory: open the case files", run: () => goTo("projects") },
];

const TemPad = () => {
  const [screen, setScreen] = useState(0);
  const [liveScreen, setLiveScreen] = useState(null);
  const screens = liveScreen ? [...SCREENS, liveScreen] : SCREENS;
  const countRef = useRef(screens.length);
  countRef.current = screens.length;
  const deviceRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetchLiveScreen()
      .then((live) => {
        if (!cancelled && live) setLiveScreen(live);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const cycle = setInterval(() => setScreen((s) => (s + 1) % countRef.current), CYCLE_MS);
    return () => clearInterval(cycle);
  }, []);

  // Pointer → tilt. --tx / --ty run from -1 to 1; the CSS turns them into
  // rotation, glare position and shadow offset.
  const onMove = (e) => {
    const el = deviceRef.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    el.style.setProperty("--tx", tx.toFixed(3));
    el.style.setProperty("--ty", ty.toFixed(3));
    el.classList.add("is-tilting");
  };
  const onLeave = () => {
    const el = deviceRef.current;
    if (!el) return;
    el.style.setProperty("--tx", "0");
    el.style.setProperty("--ty", "0");
    el.classList.remove("is-tilting");
  };

  const fields = screens[screen % screens.length];

  return (
    <div className="tempad" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="tp-float">
        <div className="tp-device" ref={deviceRef}>
          <div className="tp-shadow" aria-hidden="true" />
          {Array.from({ length: LAYERS }, (_, i) => (
            <div key={i} className="tp-layer" style={{ "--z": i + 1 }} aria-hidden="true" />
          ))}

          <div className="tp-body">
            <span className="tp-screw tp-screw--tl" aria-hidden="true" />
            <span className="tp-screw tp-screw--tr" aria-hidden="true" />
            <span className="tp-screw tp-screw--bl" aria-hidden="true" />
            <span className="tp-screw tp-screw--br" aria-hidden="true" />
            <span className="tp-grip" aria-hidden="true" />

            <div className="tp-screen">
              <div className="tp-rail" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </div>

              <nav className="tp-apps" aria-label="TemPad apps">
                {APPS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="tp-app"
                    onClick={a.run}
                    title={a.title}
                    aria-label={a.title}
                  >
                    <Icon name={a.id} />
                    <span>{a.label}</span>
                  </button>
                ))}
              </nav>

              <div className="tp-panel">
                <p className="tp-title">VARIANT FILE ////</p>
                <p className="tp-sub">
                  SELECT RECORD {screen % screens.length + 1}/{screens.length}
                </p>
                <dl className="tp-fields" key={screen}>
                  {fields.map((f, i) => (
                    <div className="tp-field" key={f.label}>
                      <dt>
                        {i + 1}.{f.label}
                      </dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <p className="tp-foot" aria-hidden="true">
                TS.08 &nbsp;MK.LXXXV // 3000
              </p>
              <span className="tp-logo" aria-hidden="true">
                TVA
              </span>
              <div className="tp-glare" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemPad;
