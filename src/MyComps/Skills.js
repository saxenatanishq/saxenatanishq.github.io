import React from "react";
import skillGroups from "../data/skills";
import SectionHead from "./SectionHead";

const Skills = () => (
  <section id="skills" className="section fade-in">
    <SectionHead n="04" label="Skills" title="Tools of the trade." />
    <div className="skills">
      {skillGroups.map((g) => (
        <div key={g.label} className="skill-card">
          <h3 className="skill-label">{g.label}</h3>
          <ul className="tags">
            {g.items.map((item) => (
              <li key={item} className="tag">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </section>
);

export default Skills;
