import React from "react";
import Hero from "./Hero";
import About from "./About";
import Experience from "./Experience";
import Projects from "./Projects";
import Skills from "./Skills";

const Body = () => (
  <main className="main">
    <Hero />
    <div className="container">
      <About />
      <Experience />
      <Projects />
      <Skills />
    </div>
  </main>
);

export default Body;
