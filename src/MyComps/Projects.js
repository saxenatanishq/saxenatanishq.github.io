import React from "react";
import projects from "../data/projects";
import SectionHead from "./SectionHead";

const Benchmarks = ({ items }) => (
  <aside className="bench" aria-label="Benchmarks">
    <p className="bench-title">Benchmarks · p50</p>
    {items.map((b) => (
      <div key={b.label} className="bench-row">
        <span className="bench-label">{b.label}</span>
        <span className="bench-track">
          <span className="bench-fill" style={{ width: b.pct + "%" }} />
        </span>
        <span className="bench-value">{b.value}</span>
      </div>
    ))}
  </aside>
);

const Projects = () => (
  <section id="projects" className="section fade-in">
    <SectionHead n="03" label="Projects" title="Case files." />
    <div className="projects">
      {projects.map((p, i) => (
        <article
          key={p.heading}
          className={"pcard" + (p.benchmarks ? " pcard--featured" : "")}
        >
          <div className="pcard-main">
            <p className="pcard-meta">
              <span className="pcard-case">Case {String(i + 1).padStart(2, "0")}</span>
              {p.cat && <span>{p.cat}</span>}
              <span className="pcard-date">{p.date}</span>
            </p>
            <h3 className="pcard-title">
              {p.link ? (
                <a href={p.link} target="_blank" rel="noopener noreferrer">
                  {p.heading}
                </a>
              ) : (
                p.heading
              )}
            </h3>
            <p className="pcard-desc">{p.desc}</p>
            <ul className="pcard-bullets">
              {p.bullets.map((b, j) => (
                <li key={j}>{b}</li>
              ))}
            </ul>
            <div className="pcard-foot">
              <ul className="tags">
                {p.tech.map((t) => (
                  <li key={t} className="tag">
                    {t}
                  </li>
                ))}
              </ul>
              {p.link ? (
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pcard-link"
                  aria-label={`${p.heading} on GitHub`}
                >
                  <i className="fa-brands fa-github" aria-hidden="true" /> Source
                  <span aria-hidden="true"> ↗</span>
                </a>
              ) : (
                <span className="pcard-link is-classified">Source classified</span>
              )}
            </div>
          </div>
          {p.benchmarks && <Benchmarks items={p.benchmarks} />}
        </article>
      ))}
    </div>
  </section>
);

export default Projects;
