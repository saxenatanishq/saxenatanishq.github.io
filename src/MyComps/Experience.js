import React from "react";
import experience, { period } from "../data/experience";
import SectionHead from "./SectionHead";
import { tiltHandlers } from "../lib/tilt";

/**
 * Experience as a branch of the Sacred Timeline: one vertical thread, a node
 * per role, and a short branch out to each card. Upcoming roles are drawn as
 * a dashed, not-yet-happened branch. Cards tilt slightly in 3D on hover and
 * swing in when the section scrolls into view (CSS, see .xp-*).
 */
const Experience = () => (
  <section id="experience" className="section fade-in">
    <SectionHead n="02" label="Experience" title="My branch of the timeline." />
    <ol className="xp">
      {experience.map((e, i) => (
        <li
          key={e.id}
          className={"xp-item" + (e.upcoming ? " is-upcoming" : "")}
          style={{ "--i": i }}
        >
          <p className="xp-when">{period(e)}</p>
          <span className="xp-node" aria-hidden="true" />
          <article className="xp-card" {...tiltHandlers}>
            <div className="xp-card-top">
              <h3 className="xp-role">{e.role}</h3>
              {e.upcoming && <span className="xp-badge">Upcoming</span>}
            </div>
            <p className="xp-org">
              {e.org} · {e.place}
            </p>
            <p className="xp-period-inline">{period(e)}</p>
            <p className="xp-desc">{e.desc}</p>
            {e.tags && (
              <ul className="tags">
                {e.tags.map((t) => (
                  <li key={t} className="tag">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </article>
        </li>
      ))}
    </ol>
  </section>
);

export default Experience;
