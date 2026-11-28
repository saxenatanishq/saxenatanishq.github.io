// TemPad terminal: command table, parser and TAB completion.
//
// Pure logic, no DOM. `run` returns { out, effects } (or a Promise of it for
// commands that hit a public API). The Terminal component prints `out` and
// performs `effects`:
//   { type: "clear" } | { type: "exit" } | { type: "go", target }
//   { type: "open", url } | { type: "theme", value } | { type: "ask", text }
//   { type: "variant", on }
// An output line is a string or { text, tone?, href? } where tone is one of
// "dim" | "accent" | "err".

import projects from "../data/projects";
import skillGroups from "../data/skills";
import { ABOUT, CONTACT, RESUME_URL } from "../data/profile";
import experience, { period } from "../data/experience";
import { cachedJSON } from "../lib/cachedJSON";

export const SECTIONS = ["about", "experience", "projects", "skills", "blogs"];
const HOME_ALIASES = ["~", "/", "..", "home"];

export const slugify = (heading) =>
  heading
    .split(/[:(]/)[0]
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const PROJECTS = projects.map((p, i) => ({ ...p, n: i + 1, slug: slugify(p.heading) }));

const FILES = {
  "about.txt": () => ABOUT,
  "experience.txt": () =>
    experience.flatMap((e) => [
      { text: `${e.role} @ ${e.org}`, tone: "accent" },
      "  " + period(e) + (e.upcoming ? "  (upcoming)" : "") + " · " + e.place,
    ]),
  "skills.txt": () =>
    skillGroups.flatMap((g) => [
      { text: g.label.toUpperCase(), tone: "accent" },
      "  " + g.items.join(", "),
    ]),
  "contact.txt": () => [
    { text: "email     " + CONTACT.email, href: "mailto:" + CONTACT.email },
    { text: "github    " + CONTACT.github, href: CONTACT.github },
    { text: "linkedin  " + CONTACT.linkedin, href: CONTACT.linkedin },
  ],
};

const ok = (out = [], effects = []) => ({ out, effects });
const err = (text) => ok([{ text, tone: "err" }]);

const findProject = (arg) => {
  if (!arg) return null;
  const q = arg.toLowerCase();
  if (/^\d+$/.test(q)) return PROJECTS[Number(q) - 1] || null;
  return (
    PROJECTS.find((p) => p.slug === q) ||
    PROJECTS.find((p) => p.slug.startsWith(q)) ||
    PROJECTS.find((p) => p.heading.toLowerCase().includes(q)) ||
    null
  );
};

// `cols` is the terminal width in characters; narrow screens get a
// compact listing so nothing wraps mid-column.
const projectList = (cols = 80) => {
  const wide = cols >= 56;
  return [
    ...PROJECTS.map((p) => ({
      text:
        String(p.n).padStart(2) +
        "  " +
        (wide ? p.slug.padEnd(34) + (p.link ? p.date : "[CLASSIFIED]") : p.slug),
      tone: p.link ? undefined : "dim",
    })),
    { text: "info <n|name> for details · open <n|name> for source", tone: "dim" },
  ];
};

const COMMANDS = {
  help: {
    desc: "list commands",
    run: () =>
      ok([
        { text: "commands", tone: "accent" },
        ...Object.entries(COMMANDS)
          .filter(([, c]) => c.desc)
          .map(([name, c]) => "  " + name.padEnd(10) + c.desc),
        {
          text: "tab completes · ↑/↓ history · ctrl+l clears",
          tone: "dim",
        },
      ]),
  },
  ls: {
    desc: "list files (ls projects)",
    run: ([dir], env) => {
      if (dir && dir.replace(/\/$/, "") === "projects") return ok(projectList(env.cols));
      if (dir) return err(`ls: cannot access '${dir}': no such timeline`);
      return ok(["about.txt  experience.txt  contact.txt  skills.txt  projects/  blogs/  resume.pdf"]);
    },
  },
  cd: {
    desc: "jump to a section (cd projects)",
    run: ([dir]) => {
      const d = (dir || "~").replace(/\/$/, "").toLowerCase();
      if (HOME_ALIASES.includes(d))
        return ok(["Returning to the Sacred Timeline…"], [{ type: "go", target: "home" }]);
      if (SECTIONS.includes(d))
        return ok([`Opening time door to /${d}…`], [{ type: "go", target: d }]);
      return err(`cd: no such timeline: ${dir}`);
    },
  },
  cat: {
    desc: "print a file (cat about.txt)",
    run: ([file]) => {
      if (!file) return err("cat: missing file operand");
      if (FILES[file]) return ok(FILES[file]());
      if (file === "resume.pdf") return err("cat: resume.pdf: binary file — try `resume`");
      return err(`cat: ${file}: no such file`);
    },
  },
  projects: { desc: "list projects", run: (_, env) => ok(projectList(env.cols)) },
  info: {
    desc: "project details (info 1)",
    run: ([arg]) => {
      const p = findProject(arg);
      if (!p) return err(`info: no project matches '${arg || ""}' — try \`projects\``);
      return ok([
        { text: `${p.heading} — ${p.date}`, tone: "accent" },
        p.desc,
        ...p.bullets.map((b) => "  - " + b),
        { text: "stack: " + p.tech.join(", "), tone: "dim" },
        p.link
          ? { text: p.link, href: p.link }
          : { text: "source: CLASSIFIED by order of the TVA", tone: "dim" },
      ]);
    },
  },
  open: {
    desc: "open a project's source (open nova)",
    run: ([arg]) => {
      const p = findProject(arg);
      if (!p) return err(`open: no project matches '${arg || ""}' — try \`projects\``);
      if (!p.link) return err(`open: ${p.slug}: source sealed by the TVA. Access denied.`);
      return ok([`Opening ${p.link}`], [{ type: "open", url: p.link }]);
    },
  },
  repos: {
    desc: "latest public GitHub repos (live)",
    run: () =>
      cachedJSON(
        `https://api.github.com/users/${CONTACT.githubUser}/repos?sort=pushed&per_page=8`
      )
        .then((repos) =>
          ok([
            { text: "recent repos — github.com/" + CONTACT.githubUser, tone: "accent" },
            ...repos.map((r) => ({
              text:
                r.name.padEnd(32) +
                ("★" + r.stargazers_count).padEnd(6) +
                (r.language || ""),
              href: r.html_url,
            })),
          ])
        )
        .catch(() => err("repos: temporal interference — GitHub is unreachable right now")),
  },
  cf: {
    desc: "Codeforces rating (live)",
    run: () =>
      cachedJSON(
        `https://codeforces.com/api/user.info?handles=${CONTACT.codeforcesHandle}`
      )
        .then((data) => {
          const u = data.result[0];
          return ok([
            {
              text: `${u.handle} · ${u.rank} · rating ${u.rating} (max ${u.maxRating})`,
              href: `https://codeforces.com/profile/${u.handle}`,
            },
          ]);
        })
        .catch(() => err("cf: temporal interference — Codeforces is unreachable right now")),
  },
  ask: {
    desc: "ask Miss Minutes (ask what's new)",
    run: (args) =>
      ok(["Paging Miss Minutes…"], [{ type: "ask", text: args.join(" ") }]),
  },
  resume: {
    desc: "open my resume",
    run: () => ok(["Retrieving variant dossier…"], [{ type: "open", url: RESUME_URL }]),
  },
  theme: {
    desc: "theme light|dark|variant|tva",
    run: ([value], env) => {
      if (!value) return ok([`current theme: ${env.theme}`]);
      if (value === "variant")
        return ok(["Variant detected. Glorious purpose mode on."], [{ type: "variant", on: true }]);
      if (value === "tva")
        return ok(["Timeline restored. For all time. Always."], [{ type: "variant", on: false }]);
      if (value !== "light" && value !== "dark")
        return err("theme: expected light, dark, variant or tva");
      return ok([`theme set to ${value}`], [{ type: "theme", value }]);
    },
  },
  neofetch: {
    desc: "about this variant",
    run: (_, env) => {
      const logo = [
        " _____  __   __    _    ",
        "|_   _| \\ \\ / /   /_\\   ",
        "  | |    \\ V /   / _ \\  ",
        "  |_|     \\_/   /_/ \\_\\ ",
        "",
        "",
      ];
      const info = [
        "variant   TSQ1130",
        "name      Tanishq Saxena",
        "base      IIT Kharagpur, CSE",
        "next      SWE Intern @ IMC Trading",
        "cf        Expert (" + CONTACT.codeforcesHandle + ")",
        "status    AUTHORIZED",
      ];
      // The ASCII logo needs ~60 columns; skip it on narrow screens.
      if ((env.cols || 80) < 60) return ok(info);
      return ok(
        info.map((line, i) => ({
          text: logo[i].padEnd(26) + line,
          tone: i < 4 ? "accent" : undefined,
        }))
      );
    },
  },
  whoami: {
    desc: "who are you?",
    run: () =>
      ok([
        "unregistered variant — your file is being processed by the TVA.",
        { text: "(looking for me? try `neofetch`)", tone: "dim" },
      ]),
  },
  history: {
    desc: "command history",
    run: (_, env) => ok(env.history.map((h, i) => String(i + 1).padStart(3) + "  " + h)),
  },
  echo: { run: (args) => ok([args.join(" ")]) },
  clear: { desc: "clear the screen", run: () => ok([], [{ type: "clear" }]) },
  exit: {
    desc: "leave the prompt",
    run: () => ok([{ text: "The TemPad stays on. It's on display. Click to come back.", tone: "dim" }], [{ type: "exit" }]),
  },

  // ── Lore (hidden from help) ──
  sudo: { run: () => err("Nice try, variant. Only He Who Remains has root.") },
  rm: {
    run: () =>
      err("Nexus event detected. Dispatching Minutemen… (permission denied)"),
  },
  prune: {
    run: (args) =>
      args.length
        ? ok([`${args.join(" ")} has been pruned. Timeline restored ✓`])
        : err("prune: missing target. Careful — don't prune yourself."),
  },
  whereis: {
    run: ([who]) =>
      (who || "").toLowerCase() === "loki"
        ? ok(["Variant L1130 not found in this timeline. Check the Void."])
        : err(`whereis: ${who || "?"}: not found`),
  },
  loki: { run: () => ok(["I am burdened with glorious purpose."]) },
  alligator: {
    run: () => ok(["🐊  Alligator Loki has entered the timeline. He bites. Mind your fingers."]),
  },
  glorious: { run: () => ok(["…purpose. Yes. We know."]) },
};

export const COMMAND_NAMES = Object.keys(COMMANDS);

export const tokenize = (input) => input.trim().split(/\s+/).filter(Boolean);

// Small edit distance for "did you mean" on typos.
const distance = (a, b) => {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
  return dp[a.length][b.length];
};

export function run(input, env = {}) {
  env = { history: [], theme: "light", cols: 80, ...env };
  const [name, ...args] = tokenize(input);
  if (!name) return ok();
  const cmd = COMMANDS[name.toLowerCase()];
  if (cmd) return cmd.run(args, env);

  const guess = COMMAND_NAMES.filter((c) => COMMANDS[c].desc).find(
    (c) => distance(c, name.toLowerCase()) <= 2
  );
  return err(
    `command not found: ${name}` + (guess ? ` — did you mean \`${guess}\`?` : " — type `help`")
  );
}

const lcp = (words) =>
  words.reduce((pre, w) => {
    let i = 0;
    while (i < pre.length && pre[i] === w[i]) i++;
    return pre.slice(0, i);
  });

const ARG_CANDIDATES = {
  cd: () => [...SECTIONS, "~"],
  ls: () => ["projects"],
  cat: () => [...Object.keys(FILES), "resume.pdf"],
  open: () => PROJECTS.map((p) => p.slug),
  info: () => PROJECTS.map((p) => p.slug),
  theme: () => ["light", "dark", "variant", "tva"],
};

// TAB completion: returns the new input value and, when ambiguous, the
// candidate list to print. Fills in the longest common prefix like a real
// shell (the same trick Nova Shell uses).
export function complete(input) {
  const endsWithSpace = /\s$/.test(input);
  const tokens = tokenize(input);
  const completingCommand = tokens.length === 0 || (tokens.length === 1 && !endsWithSpace);

  let partial;
  let pool;
  let head;
  if (completingCommand) {
    partial = (tokens[0] || "").toLowerCase();
    pool = COMMAND_NAMES.filter((c) => COMMANDS[c].desc);
    head = "";
  } else {
    const getter = ARG_CANDIDATES[tokens[0].toLowerCase()];
    if (!getter) return { value: input, options: [] };
    partial = endsWithSpace ? "" : tokens[tokens.length - 1];
    pool = getter();
    head = (endsWithSpace ? tokens : tokens.slice(0, -1)).join(" ") + " ";
  }

  const matches = pool.filter((c) => c.startsWith(partial));
  if (matches.length === 0) return { value: input, options: [] };
  if (matches.length === 1) return { value: head + matches[0] + " ", options: [] };
  const prefix = lcp(matches);
  return {
    value: head + (prefix.length > partial.length ? prefix : partial),
    options: matches,
  };
}
