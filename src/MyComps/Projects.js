import React from "react";
import projects from "../data/projects";

const Projects = () => {
  return (
    <section id="projects" className="section fade-in">
      <p className="section-label">Projects</p>
      <div className="projects-list">
        {projects.map((p, i) => {
          const content = (
            <>
              <p className="project-desc">{p.desc}</p>
              <ul className="project-bullets">
                {p.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <div className="project-tags">
                {p.tech.map((t) => (
                  <span key={t} className="project-tag">
                    {t}
                  </span>
                ))}
              </div>
              {p.link ? (
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-link"
                >
                  View on GitHub →
                </a>
              ) : (
                <span className="project-link project-classified">
                  Source classified
                </span>
              )}
            </>
          );

          return (
            <div
              key={p.heading}
              className={
                p.benchmarks ? "project-item project-item--bench" : "project-item"
              }
            >
              <p className="project-cat">
                <span className="project-case">
                  Case {String(i + 1).padStart(2, "0")}
                </span>
                {p.cat && <span> · {p.cat}</span>}
              </p>
              <div className="project-header">
                <h3 className="project-title">
                  {p.link ? (
                    <a href={p.link} target="_blank" rel="noopener noreferrer">
                      {p.heading}
                    </a>
                  ) : (
                    p.heading
                  )}
                </h3>
                <span className="project-date">{p.date}</span>
              </div>
              {p.benchmarks ? (
                <div className="project-body">
                  <div className="project-main">{content}</div>
                  <aside className="project-bench" aria-label="Benchmarks">
                    <p className="project-bench-title">Benchmarks (p50)</p>
                    {p.benchmarks.map((b) => (
                      <div key={b.label} className="bench-row">
                        <span className="bench-label">{b.label}</span>
                        <span className="bench-track">
                          <span
                            className="bench-fill"
                            style={{ width: b.pct + "%" }}
                          />
                        </span>
                        <span className="bench-value">{b.value}</span>
                      </div>
                    ))}
                  </aside>
                </div>
              ) : (
                content
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Projects;
