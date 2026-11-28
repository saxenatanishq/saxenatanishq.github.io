import { useEffect, useRef, useState } from "react";
import "./styles/tempad.css";
import "./styles/missMinutes.css";
import "./App.css";
import Header from "./MyComps/Header";
import Footer from "./MyComps/Footer";
import Body from "./MyComps/Body";
import BlogsPage from "./MyComps/BlogsPage";
import MissMinutesChat from "./MyComps/MissMinutesChat";
import { useEasterEggs } from "./easterEggs";
import { onTerminalShortcut } from "./terminal/events";

// Hash-based routes (e.g. /#/blogs) — works on refresh anywhere, including
// GitHub Pages, without a router dependency. Bare hashes (#about, #projects,
// #skills) are plain homepage anchors and are not treated as routes.
const getRoute = () =>
  window.location.hash.startsWith("#/blogs") ? "blogs" : "home";

// Scroll to the homepage section named by the hash, if any. Uses offsetTop
// (layout position, ignoring the .fade-in translateY) minus the section's
// scroll-margin-top, so the heading lands where a normal anchor click would.
const scrollToAnchor = (behavior) => {
  const anchor = window.location.hash.slice(1);
  if (!anchor || anchor.startsWith("/")) return;
  const el = document.getElementById(anchor);
  if (!el) return;
  const margin = parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0;
  window.scrollTo({ top: el.offsetTop - margin, behavior });
};

function App() {
  const [route, setRoute] = useState(getRoute);
  const prevRoute = useRef(route);
  useEasterEggs();

  // ` or Ctrl/⌘+K jumps to the TemPad terminal from anywhere.
  useEffect(() => {
    window.addEventListener("keydown", onTerminalShortcut);
    return () => window.removeEventListener("keydown", onTerminalShortcut);
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const changed = prevRoute.current !== route;
    prevRoute.current = route;

    if (route === "blogs") {
      if (changed) window.scrollTo({ top: 0, behavior: "instant" });
      document.title = "Blogs · Tanishq Saxena";
      return;
    }

    document.title = "Tanishq Saxena";

    // Coming back from Blogs with a section hash (e.g. #about): the target
    // only exists now that Body has mounted, so scroll to it. The browser
    // handles homepage clicks.
    if (changed) scrollToAnchor("smooth");
  }, [route]);

  // First load with a section hash (e.g. a shared /#projects link): the
  // browser tries the anchor before React has rendered the section, so it
  // never scrolls. Do it once after the first render.
  useEffect(() => {
    scrollToAnchor("instant");
  }, []);

  return (
    <div className="page-shell">
      <Header />
      {route === "blogs" ? <BlogsPage /> : <Body />}
      <Footer />
      <MissMinutesChat />
    </div>
  );
}

export default App;
