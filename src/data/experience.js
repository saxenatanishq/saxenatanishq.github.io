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
    desc: "Incoming summer SWE intern at IMC Trading, Mumbai.",
  },
  {
    id: "agv",
    role: "Undergraduate Researcher",
    org: "AGV — Autonomous Ground Vehicle Research Group",
    place: "IIT Kharagpur",
    start: "Apr 2025",
    end: "Present",
    desc: "Robotics research on localization and planning for autonomous vehicles.",
    tags: ["Robotics", "SLAM"],
  },
  {
    id: "codeclub",
    role: "Member",
    org: "CodeClub",
    place: "IIT Kharagpur",
    start: "Mar 2025",
    end: "Present",
    desc: "Departmental society of the Computer Science and Engineering department, IIT Kharagpur.",
  },
];

export const period = (e) => `${e.start} – ${e.end}`;

export default experience;
