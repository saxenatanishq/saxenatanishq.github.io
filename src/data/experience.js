// Experience timeline, newest first. Rendered by Experience.js and read by
// the TemPad terminal (`cat experience.txt`) and Miss Minutes.
// `upcoming: true` draws the entry as a branch that hasn't happened yet.

const experience = [
  {
    id: "imc",
    role: "Software Engineering Intern",
    org: "IMC Trading",
    place: "Mumbai",
    start: "May 2027",
    end: "Jul 2027",
    upcoming: true,
    desc: "Incoming summer SWE intern at the global market-making firm.",
  },
  {
    id: "agv",
    role: "Undergraduate Researcher",
    org: "AGV — Autonomous Ground Vehicle Research Group",
    place: "IIT Kharagpur",
    start: "Apr 2025",
    end: "Present",
    desc: "Robotics research on localization and planning for autonomous vehicles. Local INN came out of this work.",
    tags: ["Robotics", "PyTorch"],
  },
  {
    id: "codeclub",
    role: "Member",
    org: "CodeClub",
    place: "IIT Kharagpur",
    start: "Mar 2025",
    end: "Present",
    desc: "Competitive programming and software development with the campus coding club.",
    tags: ["C++", "Algorithms"],
  },
];

export const period = (e) => `${e.start} – ${e.end}`;

export default experience;
