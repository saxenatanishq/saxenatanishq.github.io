import React, { useEffect, useRef } from "react";

/**
 * Lazy wrapper for the three.js Sacred Timeline behind the hero.
 * Loads nothing on small screens or without WebGL; with reduced motion it
 * renders a single still frame.
 */
const MIN_WIDTH = 768;

const hasWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch (e) {
    return false;
  }
};

const HeroTimeline = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (window.innerWidth < MIN_WIDTH || !hasWebGL()) return undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cleanup = null;
    let cancelled = false;
    import("../three/sacredTimeline")
      .then(({ mount }) => {
        if (!cancelled && ref.current) cleanup = mount(ref.current, { still });
      })
      .catch(() => {
        /* WebGL init failed — the hero simply stays plain */
      });

    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, []);

  return <div className="hero-timeline" ref={ref} aria-hidden="true" />;
};

export default HeroTimeline;
