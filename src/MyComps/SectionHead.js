import React from "react";

// Section heading: a small numbered mono label and a short headline.
const SectionHead = ({ n, label, title }) => (
  <header className="section-head">
    <p className="section-label">
      {n && <span className="section-num">{n}</span>}
      {label}
    </p>
    <h2 className="section-title">{title}</h2>
  </header>
);

export default SectionHead;
