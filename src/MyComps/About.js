import React from "react";
import { ABOUT } from "../data/profile";

const About = () => {
  return (
    <section id="about" className="section fade-in">
      <p className="section-label">About</p>
      <div className="about-text">
        {ABOUT.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </section>
  );
};

export default About;
