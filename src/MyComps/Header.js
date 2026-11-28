import React, { useEffect, useState } from "react";
import { THEME_EVENT, applyTheme, getTheme } from "../theme";
import { openTerminal } from "../terminal/events";

const Header = () => {
  const [theme, setTheme] = useState(getTheme);

  // Stay in sync when something else (e.g. the terminal) switches theme.
  useEffect(() => {
    const onThemeChange = (e) => setTheme(e.detail);
    window.addEventListener(THEME_EVENT, onThemeChange);
    return () => window.removeEventListener(THEME_EVENT, onThemeChange);
  }, []);

  const toggleTheme = () => applyTheme(theme === "dark" ? "light" : "dark");

  const isDark = theme === "dark";

  return (
    <header className="header">
      <div className="container">
        <div className="header-inner">
          <span className="header-name">Tanishq Saxena</span>
          <nav className="header-nav">
            <a href="#about">About</a>
            <a href="#projects">Projects</a>
            <a href="#skills">Skills</a>
            <a href="#/blogs">Blogs</a>
            <a
              href="https://saxenatanishq.github.io/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-resume"
            >
              Resume
            </a>
            <button
              type="button"
              className="theme-toggle terminal-toggle"
              onClick={openTerminal}
              aria-label="Open TemPad terminal"
              title="Open TemPad terminal (` or Ctrl+K)"
            >
              <span aria-hidden="true">&gt;_</span>
            </button>
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              <i
                className={isDark ? "fa-solid fa-moon" : "fa-solid fa-sun"}
                aria-hidden="true"
              />
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
