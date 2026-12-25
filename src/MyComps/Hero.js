import React from "react";
import HeroTimeline from "./HeroTimeline";
import Terminal from "./Terminal";
import { CONTACT, RESUME_URL } from "../data/profile";

const Hero = () => (
  <section className="hero">
    <HeroTimeline />
    <div className="container hero-grid">
      <div>
        <h1 className="hero-title">Tanishq Saxena</h1>
        <p className="hero-lead">
          CS undergrad building projects, exploring new things and doing
          robotics research at AGV. Incoming SWE intern at IMC Trading.
        </p>
        <p className="links">
          <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={"mailto:" + CONTACT.email}>Email</a>
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">Resume</a>
        </p>
      </div>
      <Terminal />
    </div>
  </section>
);

export default Hero;
