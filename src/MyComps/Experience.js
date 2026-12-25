import React from "react";
import experience, { period } from "../data/experience";
import SectionHead from "./SectionHead";

// One thin thread (the Sacred Timeline) with a node per role. An upcoming
// role gets a hollow node: that branch hasn't happened yet.
const Experience = () => (
  <section id="experience" className="section">
    <SectionHead title="Experience" />
    <ol className="xp">
      {experience.map((e) => (
        <li key={e.id} className={"row xp-item" + (e.upcoming ? " is-upcoming" : "")}>
          <p className="row-date">{period(e)}</p>
          <div className="row-main">
            <h3 className="row-title">{e.role}</h3>
            <p className="xp-org">
              {e.org} · {e.place}
            </p>
            <p className="row-desc">{e.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default Experience;
