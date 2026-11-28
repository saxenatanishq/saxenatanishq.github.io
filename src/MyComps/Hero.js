import React from "react";
import HeroTimeline from "./HeroTimeline";
import Terminal from "./Terminal";
import { CONTACT, RESUME_URL } from "../data/profile";

const Hero = () => (
  <section className="hero">
    <HeroTimeline />
    <div className="container hero-grid">
      <div className="hero-copy">
        <p className="hero-badge">
          <span className="hero-badge-dot" aria-hidden="true" />
          Variant TSQ1130 · IIT Kharagpur
        </p>
        <h1 className="hero-title">
          Tanishq Saxena<span className="hero-dot">.</span>
        </h1>
        <p className="hero-lead">
          CS undergrad building low-latency systems in C++ and doing robotics
          research at AGV. Incoming SWE intern at <strong>IMC Trading</strong>.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#projects">
            View projects <span aria-hidden="true">→</span>
          </a>
          <a className="btn" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
            Resume
          </a>
          <span className="hero-social">
            <a href={CONTACT.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <i className="fa-brands fa-github" aria-hidden="true" />
            </a>
            <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <i className="fa-brands fa-linkedin" aria-hidden="true" />
            </a>
            <a href={"mailto:" + CONTACT.email} aria-label="Email">
              <i className="fa-regular fa-envelope" aria-hidden="true" />
            </a>
          </span>
        </div>
      </div>
      <Terminal />
    </div>
  </section>
);

export default Hero;
