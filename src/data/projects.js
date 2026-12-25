// Shared project data: rendered by Projects.js and read by the TemPad
// terminal. Leave link as "" when there is no public source to point to.

const projects = [
  {
    heading: "Arena",
    date: "Oct – Dec 2026",
    desc:
      "Tournament platform for autonomous trading bots. Bots quote prices to customers and trade on a simulated exchange, then get ranked by net profit over many random markets. Built for Inter IIT Tech Meet 15.0.",
    bullets: [
      "C++20 matching engine that reproduces the reference Python kit bit for bit, checked by differential testing with zero tolerance.",
      "Times bots by CPU instructions instead of wall-clock time, so a busy machine doesn't change a bot's score.",
      "Fair-share scheduler that spreads runs across two HPC clusters, with bootstrap confidence intervals on the final ranking.",
    ],
    tech: ["C++20", "Python", "FastAPI", "SolidJS", "Slurm", "Docker"],
    link: "",
  },
  {
    heading: "Uluru",
    date: "Dec 2026",
    desc:
      "Offline pipeline that finds vulnerabilities in closed-source router firmware, starting from nothing but the firmware image. Team project for Inter IIT Tech Meet 15.0; I built the harness that runs the firmware and decides what counts as a bug.",
    bullets: [
      "Runs one input against the real binary, with no source, symbols or device, and returns one classified verdict.",
      "Snapshots a live service after startup and moves it into a Unicorn ARM emulator, so functions deep in the binary can be fuzzed directly.",
      "Confirmed 34 bugs from a 66-CVE regression set for the Tenda AC15 router's web server.",
    ],
    tech: ["Python", "C", "ARM", "QEMU", "Unicorn", "AFL++"],
    link: "",
  },
  {
    heading: "Nova Shell",
    date: "Oct 2026",
    desc:
      "POSIX-compliant command-line interpreter in C++23 with zero-copy parsing and raw-mode line editing.",
    bullets: [
      "Multi-stage pipelines, file-descriptor redirection, background jobs and programmable TAB completion.",
      "Median timings: 116 ns to match a completion prefix, 331 ns to split a command, 1.51 µs to run a builtin.",
    ],
    tech: ["C++23", "Linux / POSIX"],
    link: "https://github.com/saxenatanishq/nova-shell",
  },
  {
    heading: "Local INN: Localization using Invertible Neural Networks",
    date: "Dec 2025",
    desc:
      "Research project on high-speed robot localization, using invertible neural networks to estimate full pose distributions with uncertainty.",
    bullets: [
      "Accuracy comparable to particle filters, and stable at high speeds (5 m/s).",
      "Raised the localization rate from 45 Hz to 270 Hz with a VAE-based INN pipeline.",
    ],
    tech: ["Python", "PyTorch"],
    link: "https://github.com/AGV-RG/Local_Inn",
  },
  {
    heading: "Target-Biased Obstacle Avoidance",
    date: "Mar 2025",
    desc:
      "Navigation algorithm that steers a vehicle around obstacles toward given waypoints using LIDAR data.",
    bullets: [
      "Extends Follow-the-Gap with a custom potential function that balances safety, gap width and target direction.",
    ],
    tech: ["Python", "NumPy"],
    link: "https://github.com/saxenatanishq/Vehicle-obstacle-avoidance",
  },
];

export default projects;
