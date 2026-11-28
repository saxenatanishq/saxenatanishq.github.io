import React, { useEffect, useRef } from "react";
import { CONTACT, RESUME_URL } from "../data/profile";

/**
 * Footer: a short contact call-to-action, a thin Sacred Timeline strip
 * (2D canvas: one thread, branches swaying off it) and a credits row.
 * The strip only animates while on screen, and holds still for reduced
 * motion. Colors come from --tl-main / --tl-branch.
 */
const BRANCHES = [
  { x: 0.08, dir: 1, offset: 0 },
  { x: 0.2, dir: -1, offset: 1.5 },
  { x: 0.33, dir: 1, offset: 3 },
  { x: 0.47, dir: -1, offset: 4.5 },
  { x: 0.6, dir: 1, offset: 2 },
  { x: 0.72, dir: -1, offset: 5 },
  { x: 0.86, dir: 1, offset: 1 },
];

const useTimelineCanvas = (ref) => {
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas && canvas.getContext && canvas.getContext("2d");
    if (!ctx) return undefined;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    // Colors are read every frame so a theme switch recolors immediately.
    function draw() {
      const styles = getComputedStyle(canvas);
      const main = styles.getPropertyValue("--tl-main").trim();
      const branch = styles.getPropertyValue("--tl-branch").trim();
      const mid = height / 2;
      const wave = (x) => mid + Math.sin(x * 0.012 + time) * 4;
      const len = height * 0.42;

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = branch;
      BRANCHES.forEach((b) => {
        const x0 = b.x * width;
        const y0 = wave(x0);
        const sway = Math.sin(time * 0.8 + b.offset);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(
          x0 + len * 0.6,
          y0 - b.dir * len * 0.15,
          x0 + len * 1.4 + sway * 8,
          y0 - b.dir * (len + sway * 4)
        );
        ctx.stroke();
      });

      ctx.strokeStyle = main;
      ctx.beginPath();
      for (let x = -10; x <= width + 10; x += 6) {
        if (x === -10) ctx.moveTo(x, wave(x));
        else ctx.lineTo(x, wave(x));
      }
      ctx.stroke();
    }

    const loop = () => {
      time += 0.02;
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!still && !raf) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(canvas);
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-variant"],
    });
    resize();
    window.addEventListener("resize", resize);

    return () => {
      stop();
      io.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [ref]);
};

const Footer = () => {
  const canvasRef = useRef(null);
  useTimelineCanvas(canvasRef);

  return (
    <footer className="footer" id="contact">
      <div className="container footer-cta">
        <p className="section-label">
          <span className="section-num">05</span>Contact
        </p>
        <h2 className="footer-title">Let's talk across timelines.</h2>
        <p className="footer-text">
          Internships, research or something you've built: email is the fastest
          way to reach me.
        </p>
        <div className="footer-actions">
          <a className="btn btn-primary" href={"mailto:" + CONTACT.email}>
            <i className="fa-regular fa-envelope" aria-hidden="true" /> {CONTACT.email}
          </a>
          <a className="btn" href={CONTACT.github} target="_blank" rel="noopener noreferrer">
            <i className="fa-brands fa-github" aria-hidden="true" /> GitHub
          </a>
          <a className="btn" href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
            <i className="fa-brands fa-linkedin" aria-hidden="true" /> LinkedIn
          </a>
        </div>
      </div>

      <canvas className="footer-timeline" ref={canvasRef} aria-hidden="true" />

      <div className="container footer-bottom">
        <span>© 2026 Tanishq Saxena</span>
        <span className="footer-mono">Authorized by the TVA · TSQ1130</span>
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
          Resume ↗
        </a>
      </div>
    </footer>
  );
};

export default Footer;
