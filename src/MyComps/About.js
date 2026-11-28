import React from "react";
import { ABOUT, FACTS } from "../data/profile";
import SectionHead from "./SectionHead";
import TemPad from "./TemPad";

const About = () => (
  <section id="about" className="section fade-in">
    <SectionHead n="01" label="About" title="A variant from IIT Kharagpur." />
    <div className="about-grid">
      <div>
        <div className="about-text">
          {ABOUT.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <dl className="facts">
          {FACTS.map((f) => (
            <div className="fact" key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <TemPad />
    </div>
  </section>
);

export default About;
