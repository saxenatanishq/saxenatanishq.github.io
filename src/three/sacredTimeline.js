// Sacred Timeline: a quiet three.js scene behind the hero. One thread runs
// into the distance; branches split off it, grow, and fade ("pruned").
// Thin lines in the site accent color at low opacity: atmosphere, not a show.
//
// mount(container, { still }) → cleanup(). Loaded lazily by HeroTimeline,
// so three.js never lands in the main bundle.

import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Line,
  LineBasicMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";

const MAIN_POINTS = 160;
const BRANCH_POINTS = 32;
const BRANCHES = 8;

const accent = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() ||
  "#ff7a1a";

// The main thread, parameterised by u ∈ [0, 1]: near on the left, receding
// into the distance on the right, with a slow wave.
const mainAt = (u, t) => {
  const x = -22 + 62 * u;
  const z = 2 - 22 * u;
  const y = -2.5 + 1.1 * u + Math.sin(u * 9 + t * 0.45) * 0.3 + Math.sin(u * 23 - t * 0.3) * 0.06;
  return [x, y, z];
};

export function mount(container, { still = false } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.set(0, 0.6, 12);
  camera.lookAt(2, -0.6, -6);

  const color = new Color(accent());

  // Main thread.
  const mainPos = new Float32Array(MAIN_POINTS * 3);
  const mainGeo = new BufferGeometry();
  mainGeo.setAttribute("position", new BufferAttribute(mainPos, 3));
  const mainMat = new LineBasicMaterial({ color, transparent: true, opacity: 0.55 });
  scene.add(new Line(mainGeo, mainMat));

  // Branches: each has a life cycle of grow → hold → fade, then respawns.
  const branches = Array.from({ length: BRANCHES }, (_, i) => {
    const pos = new Float32Array(BRANCH_POINTS * 3);
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    const mat = new LineBasicMaterial({ color, transparent: true, opacity: 0 });
    scene.add(new Line(geo, mat));
    const b = { pos, geo, mat, age: 0 };
    respawn(b, -i * 1.6); // stagger first appearances
    return b;
  });

  function respawn(b, startAge = 0) {
    b.u0 = 0.1 + Math.random() * 0.75;
    b.dir = Math.random() < 0.5 ? -1 : 1;
    b.rise = 1.2 + Math.random() * 2.2;
    b.span = 0.06 + Math.random() * 0.1;
    b.life = 7 + Math.random() * 4;
    b.age = startAge;
  }

  let t = 0;

  const update = (dt) => {
    t += dt;

    for (let i = 0; i < MAIN_POINTS; i++) {
      mainPos.set(mainAt(i / (MAIN_POINTS - 1), t), i * 3);
    }
    mainGeo.attributes.position.needsUpdate = true;

    branches.forEach((b) => {
      b.age += dt;
      if (b.age > b.life) respawn(b);
      if (b.age < 0) {
        b.mat.opacity = 0;
        return;
      }
      const p = b.age / b.life;
      const grow = Math.min(1, p / 0.35);
      b.mat.opacity = 0.35 * (p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25);

      // Follow the thread forward, then peel up or down on a curve.
      for (let i = 0; i < BRANCH_POINTS; i++) {
        const s = (i / (BRANCH_POINTS - 1)) * grow;
        const [x, , z] = mainAt(b.u0 + b.span * s, t);
        const [, y0] = mainAt(b.u0, t);
        b.pos.set([x, y0 + b.dir * b.rise * s * s, z], i * 3);
      }
      b.geo.attributes.position.needsUpdate = true;
    });
  };

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const recolor = () => {
    color.set(accent());
    mainMat.color.copy(color);
    branches.forEach((b) => b.mat.color.copy(color));
    renderer.render(scene, camera);
  };
  // The theme attribute flips on <html>; follow it.
  const themeObserver = new MutationObserver(recolor);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-variant"],
  });

  // Only animate while the hero is on screen and the tab is visible.
  let visible = true;
  let raf = 0;
  let last = performance.now();
  const loop = (now) => {
    update(Math.min(0.05, (now - last) / 1000));
    last = now;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (still || raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(container);
  const onVisibility = () => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", resize);

  // Still mode (reduced motion): one settled frame with a few branches.
  if (still) {
    branches.forEach((b, i) => {
      b.age = b.life * (0.3 + i * 0.05);
    });
  }
  update(still ? 0 : 0.016);
  resize();
  start();

  return () => {
    stop();
    io.disconnect();
    themeObserver.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", resize);
    mainGeo.dispose();
    mainMat.dispose();
    branches.forEach((b) => {
      b.geo.dispose();
      b.mat.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}
