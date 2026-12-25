import React from "react";
import skillGroups from "../data/skills";
import SectionHead from "./SectionHead";

const Skills = () => (
  <section id="skills" className="section">
    <SectionHead title="Skills" />
    <dl className="skills">
      {skillGroups.map((g) => (
        <div key={g.label} className="skill">
          <dt>{g.label}</dt>
          <dd>{g.items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export default Skills;
