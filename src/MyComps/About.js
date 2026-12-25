import React from "react";
import { ABOUT } from "../data/profile";
import SectionHead from "./SectionHead";
import TemPad from "./TemPad";

const About = () => (
  <section id="about" className="section">
    <div className="about-grid">
      <div className="about-text">
        <SectionHead title="About" />
        {ABOUT.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <TemPad />
    </div>
  </section>
);

export default About;
