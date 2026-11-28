import React from "react";
import skillGroups from "../data/skills";

const Skills = () => {
  return (
    <section id="skills" className="section fade-in">
      <p className="section-label">Skills</p>
      <div className="skills-grid">
        {skillGroups.map((g) => (
          <div key={g.label}>
            <p className="skill-category-label">{g.label}</p>
            <div className="skill-items">{g.items.join(", ")}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Skills;
