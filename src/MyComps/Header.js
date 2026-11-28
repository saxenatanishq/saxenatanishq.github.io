import React, { useEffect, useState } from "react";
import { THEME_EVENT, VARIANT_EVENT, applyTheme, getTheme, isVariant } from "../theme";
import { toggleNexusEvent } from "../easterEggs";
import { RESUME_URL } from "../data/profile";

const LINKS = [
  { href: "#about", label: "About", hideSm: true },
  { href: "#experience", label: "Experience", wide: true },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills", wide: true },
  { href: "#/blogs", label: "Blogs" },
];

const Header = () => {
  const [theme, setTheme] = useState(getTheme);
  const [scrolled, setScrolled] = useState(false);
  const [variant, setVariantOn] = useState(isVariant);

  // Stay in sync when something else (e.g. the terminal) switches theme.
  useEffect(() => {
    const onThemeChange = (e) => setTheme(e.detail);
    window.addEventListener(THEME_EVENT, onThemeChange);
    return () => window.removeEventListener(THEME_EVENT, onThemeChange);
  }, []);

  useEffect(() => {
    const onVariant = (e) => setVariantOn(e.detail);
    window.addEventListener(VARIANT_EVENT, onVariant);
    return () => window.removeEventListener(VARIANT_EVENT, onVariant);
  }, []);

  // A hairline under the header once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isDark = theme === "dark";

  return (
    <header className={"header" + (scrolled ? " is-scrolled" : "")}>
      <div className="container header-inner">
        <a href="#/" className="brand" onClick={(e) => {
          e.preventDefault();
          if (window.location.hash.startsWith("#/")) window.location.hash = "";
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}>
          Tanishq Saxena<span className="brand-dot">.</span>
        </a>
        <nav className="nav" aria-label="Main">
          {variant && (
            <button
              type="button"
              className="variant-pill"
              onClick={toggleNexusEvent}
              aria-label="Variant mode is on. Switch back to TVA"
              title="Variant mode is on. Click to restore the TVA timeline."
            >
              Variant <span aria-hidden="true">×</span>
            </button>
          )}
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={[l.wide && "nav-wide", l.hideSm && "nav-sm-hide"].filter(Boolean).join(" ") || undefined}
            >
              {l.label}
            </a>
          ))}
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="nav-resume">
            Resume
          </a>
          <button
            type="button"
            className="icon-btn"
            onClick={() => applyTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            <i className={isDark ? "fa-solid fa-moon" : "fa-solid fa-sun"} aria-hidden="true" />
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
