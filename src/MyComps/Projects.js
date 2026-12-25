import React from "react";
import projects from "../data/projects";
import SectionHead from "./SectionHead";

const Projects = () => (
  <section id="projects" className="section">
    <SectionHead title="Projects" />
    {projects.map((p) => (
      <article key={p.heading} className="row project">
        <p className="row-date">{p.date}</p>
        <div className="row-main">
          <h3 className="row-title">
            {p.link ? (
              <a href={p.link} target="_blank" rel="noopener noreferrer">
                {p.heading}
              </a>
            ) : (
              p.heading
            )}
          </h3>
          <p className="row-desc">{p.desc}</p>
          <ul className="row-bullets">
            {p.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <p className="row-tech">{p.tech.join(", ")}</p>
        </div>
      </article>
    ))}
  </section>
);

export default Projects;
