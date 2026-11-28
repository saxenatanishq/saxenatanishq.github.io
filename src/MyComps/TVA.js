import React, { useState, useEffect, useRef } from "react";
import MissMinutes from "./MissMinutes";
import { cachedJSON } from "../lib/cachedJSON";
import { CONTACT } from "../data/profile";

/**
 * TVA TemPad — wide landscape handheld in normal document flow.
 * Cycles 3 variant-file screens every ~5.5s with a brief CRT refresh.
 * The screen is decorative (aria-hidden); Miss Minutes beside it is a
 * button that opens her chat. Respects prefers-reduced-motion.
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
    cachedJSON(
      `https://codeforces.com/api/user.info?handles=${CONTACT.codeforcesHandle}`
    ),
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
const REFRESH_MS = 150;

const TVA = () => {
  const [screen, setScreen] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [liveScreen, setLiveScreen] = useState(null);
  const screens = liveScreen ? [...SCREENS, liveScreen] : SCREENS;
  const countRef = useRef(screens.length);
  countRef.current = screens.length;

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
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let refreshTimer = null;

    const cycle = setInterval(() => {
      if (reducedMotion) {
        setScreen((s) => (s + 1) % countRef.current);
        return;
      }

      setRefreshing(true);
      refreshTimer = setTimeout(() => {
        setScreen((s) => (s + 1) % countRef.current);
        setRefreshing(false);
        refreshTimer = null;
      }, REFRESH_MS);
    }, CYCLE_MS);

    return () => {
      clearInterval(cycle);
      if (refreshTimer) clearTimeout(refreshTimer);
    };
  }, []);

  return (
    <aside className="tva-tempad">
      <div className="tva-shell" aria-hidden="true">
        <div className="tva-bezel">
          <div className="tva-screen">
            <div className="tva-screen-glow" />
            <div className="tva-grid" />
            <div className="tva-scanlines" />
            <div className="tva-grain" />
            <div className="tva-vignette" />

            <div className={`tva-content${refreshing ? " tva-refresh" : ""}`}>
              <div className="tva-header">
                <span className="tva-header-main">TIME VARIANCE AUTHORITY</span>
                <span className="tva-header-sub">VARIANT FILE</span>
              </div>

              <div className="tva-rule" />

              <dl className="tva-fields">
                {screens[screen % screens.length].map((f) => (
                  <div className="tva-field" key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="tva-rule" />

              <div className="tva-footer">
                <span className="tva-footer-meta">
                  TS.08&nbsp;&nbsp;MK.LXXXV // 3000
                </span>
                <span className="tva-footer-badge">TVA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <MissMinutes />
    </aside>
  );
};

export default TVA;