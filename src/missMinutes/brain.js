// Miss Minutes' "brain": a tiny keyword-intent matcher over the site's own
// data. No server, no LLM. `reply(text)` returns:
//   { text, chips?, actions?, live? }
// chips   — quick replies; each { label, ask } (sends `ask` as a question)
//           or { label, action } (performs an action directly)
// actions — performed immediately: { type: "go", target } | { type: "open", url }
//           | { type: "terminal" } | { type: "tour" }
// live    — optional () => Promise<string> for a follow-up line with live data
//
// To swap in an LLM later, replace `reply` with something that returns the
// same shape; the chat UI doesn't need to change.

import projects from "../data/projects";
import skillGroups from "../data/skills";
import { CONTACT, RESUME_URL } from "../data/profile";
import { slugify } from "../terminal/commands";
import { cachedJSON } from "../terminal/cachedJSON";

export const DEFAULT_CHIPS = [
  { label: "Show me projects", ask: "projects" },
  { label: "What's he working on?", ask: "what is he working on" },
  { label: "Resume", ask: "resume" },
  { label: "Contact", ask: "contact" },
  { label: "Take the tour", action: { type: "tour" } },
];

export const GREETING = {
  text: "Hey y'all! I'm Miss Minutes, your guide on this here timeline. Ask me about Tanishq's projects, skills or how to reach him.",
  chips: DEFAULT_CHIPS,
};

export const normalize = (text) =>
  (text || "")
    .toLowerCase()
    .replace(/c\+\+/g, "cpp")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

// Extra words people might use for a project, beyond its own title.
const PROJECT_ALIASES = {
  "nova-shell": ["nova", "posix", "interpreter"],
  "local-inn": ["inn", "localization", "localisation", "invertible"],
  civix: ["civix", "sih", "hackathon", "civic"],
  "target-biased-obstacle-avoidance": ["obstacle", "avoidance", "lidar", "navigation"],
  "sparse-optical-flow": ["optical", "flow", "lucas", "kanade", "vision"],
  papershare: ["papershare", "paper", "answer", "exam"],
};

const PROJECTS = projects.map((p) => {
  const slug = slugify(p.heading);
  return { ...p, slug, keys: PROJECT_ALIASES[slug] || slug.split("-") };
});

const githubRepoPath = (url) => {
  const m = /github\.com\/([^/]+\/[^/#?]+)/.exec(url || "");
  return m ? m[1] : null;
};

const repoStats = (url) => () =>
  cachedJSON("https://api.github.com/repos/" + githubRepoPath(url)).then((r) => {
    const pushed = new Date(r.pushed_at).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    return `Live from GitHub: ★ ${r.stargazers_count} · ${r.language || "mixed"} · last pushed ${pushed}.`;
  });

const projectReply = (p) => ({
  text: `${p.heading} (${p.date}). ${p.desc} Built with ${p.tech.join(", ")}.`,
  chips: [
    p.link
      ? { label: "Open on GitHub", action: { type: "open", url: p.link } }
      : { label: "Source? (classified)", ask: "why is nova shell classified" },
    { label: "Show it on the page", action: { type: "go", target: "projects" } },
    { label: "Other projects", ask: "projects" },
  ],
  live: p.link && githubRepoPath(p.link) ? repoStats(p.link) : undefined,
});

// Every known tech word → the projects / skill groups that mention it.
const techMatches = (words) => {
  const hits = [];
  words.forEach((w) => {
    if (w.length < 2) return;
    const inProjects = PROJECTS.filter((p) =>
      p.tech.some((t) => normalize(t).includes(w))
    );
    const inSkills = skillGroups.filter((g) =>
      g.items.some((i) => normalize(i).includes(w))
    );
    if (inProjects.length || inSkills.length) hits.push({ w, inProjects, inSkills });
  });
  return hits;
};

const INTENTS = [
  {
    keys: ["hi", "hello", "hey", "howdy", "yo", "sup"],
    reply: () => GREETING,
  },
  {
    keys: ["projects", "project", "built", "build", "work", "portfolio", "made"],
    reply: () => ({
      text: `He's filed ${PROJECTS.length} projects with the TVA. Pick one, sugar:`,
      chips: PROJECTS.map((p) => ({ label: p.heading.split(/[:(]/)[0].trim(), ask: p.slug })),
      actions: [{ type: "go", target: "projects" }],
    }),
  },
  {
    keys: ["working", "current", "currently", "now", "latest", "recent", "new"],
    reply: () => ({
      ...projectReply(PROJECTS[0]),
      text: `Latest on his timeline is ${PROJECTS[0].heading}: ${PROJECTS[0].desc}`,
    }),
  },
  {
    keys: ["classified", "sealed", "private", "source"],
    reply: () => ({
      text: "Some case files are still sealed by the TVA, darlin'. Nova Shell's source isn't linked on the page yet. Ask Tanishq directly if you're curious!",
      chips: [{ label: "Contact", ask: "contact" }],
    }),
  },
  {
    keys: ["skills", "skill", "stack", "languages", "language", "tech", "technologies", "know"],
    reply: () => ({
      text: skillGroups
        .slice(0, 3)
        .map((g) => `${g.label}: ${g.items.join(", ")}`)
        .join(". ") + ".",
      chips: [
        { label: "Competitive programming", ask: "codeforces" },
        { label: "Security / CTF", ask: "security" },
      ],
      actions: [{ type: "go", target: "skills" }],
    }),
  },
  {
    keys: ["intern", "interning", "internship", "imc", "company", "employer", "experience", "job", "agv", "research", "researcher", "codeclub"],
    reply: () => ({
      text: "He's an undergrad researcher at AGV (autonomous ground vehicles) at IIT Kharagpur, a member of CodeClub, and an upcoming SWE Intern at IMC Trading in Mumbai.",
      chips: [
        { label: "Research project", ask: "local inn" },
        { label: "Resume", ask: "resume" },
      ],
    }),
  },
  {
    keys: ["college", "university", "iit", "kharagpur", "kgp", "study", "studies", "education", "degree", "year"],
    reply: () => ({
      text: "He's a third-year Computer Science undergrad at IIT Kharagpur.",
      chips: DEFAULT_CHIPS.slice(0, 3),
    }),
  },
  {
    keys: ["codeforces", "cf", "competitive", "cp", "rating", "contest"],
    reply: () => ({
      text: `He's a Codeforces Expert, handle ${CONTACT.codeforcesHandle}.`,
      chips: [
        {
          label: "Open profile",
          action: { type: "open", url: "https://codeforces.com/profile/" + CONTACT.codeforcesHandle },
        },
      ],
      live: () =>
        cachedJSON(`https://codeforces.com/api/user.info?handles=${CONTACT.codeforcesHandle}`).then(({ result: [u] }) => `Live rating: ${u.rating} (${u.rank}), max ${u.maxRating}.`),
    }),
  },
  {
    keys: ["security", "ctf", "xss", "sqli", "burp", "hacking", "web"],
    reply: () => {
      const g = skillGroups.find((s) => /security/i.test(s.label));
      return { text: `On the security side: ${g ? g.items.join(", ") : "web exploitation and CTFs"}.` };
    },
  },
  {
    keys: ["contact", "email", "mail", "reach", "hire", "linkedin", "connect", "talk"],
    reply: () => ({
      text: `You can reach him at ${CONTACT.email}, or find him on GitHub and LinkedIn.`,
      chips: [
        { label: "Email", action: { type: "open", url: "mailto:" + CONTACT.email } },
        { label: "LinkedIn", action: { type: "open", url: CONTACT.linkedin } },
        { label: "GitHub", action: { type: "open", url: CONTACT.github } },
      ],
    }),
  },
  {
    keys: ["resume", "cv"],
    reply: () => ({
      text: "Here's his variant dossier. Opening it in a new tab.",
      actions: [{ type: "open", url: RESUME_URL }],
    }),
  },
  {
    keys: ["github", "repos", "repositories", "repository", "code"],
    reply: () => ({
      text: "His GitHub has the most up-to-date timeline. Want me to open it?",
      chips: [
        { label: "Open GitHub", action: { type: "open", url: CONTACT.github } },
        { label: "List repos in terminal", action: { type: "terminal" } },
      ],
    }),
  },
  {
    keys: ["blog", "blogs", "writing", "posts", "articles"],
    reply: () => ({
      text: "Taking you to the blog. Fair warning: the shelves might be a little empty.",
      actions: [{ type: "go", target: "blogs" }],
    }),
  },
  {
    keys: ["terminal", "shell", "commands", "command", "console"],
    reply: () => ({
      text: "Opening the TemPad terminal. Type `help` in there. Press ` or Ctrl+K any time.",
      actions: [{ type: "terminal" }],
    }),
  },
  {
    keys: ["tour", "guide", "around", "show", "navigate"],
    reply: () => ({ text: "Right this way!", actions: [{ type: "tour" }] }),
  },
  {
    keys: ["who", "you", "minutes", "miss", "yourself"],
    reply: () => ({
      text: "I'm Miss Minutes, the TVA's mascot. On this timeline I just help folks find their way around Tanishq's work.",
      chips: DEFAULT_CHIPS,
    }),
  },
  {
    keys: ["loki", "tva", "timeline", "variant", "marvel", "kang", "remains", "sylvie"],
    reply: () => ({
      text: "For all time. Always. Tanishq's a massive Marvel fan, hence the TemPad. Don't go makin' any nexus events now.",
    }),
  },
  {
    keys: ["thanks", "thank", "thx", "bye", "cool", "nice", "great"],
    reply: () => ({ text: "Anytime, sugar. Holler if you need me!" }),
  },
];

export const FALLBACK = {
  text: "That's above my pay grade, sugar. Try one of these:",
  chips: DEFAULT_CHIPS,
};

export function reply(input) {
  const words = normalize(input);
  if (!words.length) return FALLBACK;
  const joined = words.join(" ");

  // 1. A specific project by name, slug or alias.
  const project =
    PROJECTS.find((p) => joined.includes(p.slug.replace(/-/g, " ")) || words.includes(p.slug)) ||
    PROJECTS.map((p) => ({ p, n: p.keys.filter((k) => words.includes(k)).length }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n)[0]?.p;
  // "why is nova shell classified" should hit the classified intent instead.
  if (project && !words.some((w) => ["classified", "sealed", "private"].includes(w)))
    return projectReply(project);

  // 2. Best keyword intent.
  let best = null;
  let bestScore = 0;
  INTENTS.forEach((intent) => {
    const score = intent.keys.filter((k) => words.includes(k)).length;
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  });

  // 3. "Does he know React?" — a tech word beats the generic skills intent.
  const tech = techMatches(words.filter((w) => !["he", "does", "know", "skills", "tech"].includes(w)));
  if (tech.length && (!best || best.keys.includes("skills"))) {
    const { w, inProjects, inSkills } = tech[0];
    const label = inSkills[0]
      ? inSkills[0].items.find((i) => normalize(i).includes(w))
      : inProjects[0].tech.find((t) => normalize(t).includes(w));
    return {
      text: inProjects.length
        ? `Yep, ${label}. He used it in ${inProjects.map((p) => p.heading.split(/[:(]/)[0].trim()).join(", ")}.`
        : `Yep, ${label} is in his toolkit.`,
      chips: inProjects.slice(0, 3).map((p) => ({ label: p.heading.split(/[:(]/)[0].trim(), ask: p.slug })),
    };
  }

  return best ? best.reply() : FALLBACK;
}

// Guided tour: each step scrolls to a section and says one line.
export const TOUR = [
  { target: "home", text: "This here's the TemPad: his variant file. That's me next to it!" },
  { target: "about", text: "About: who he is and where he's headed next." },
  { target: "projects", text: "Projects: his case files. Click a title to see the source." },
  { target: "skills", text: "Skills: languages, frameworks and tools he works with." },
  { target: "terminal", text: "Psst: press ` (or Ctrl+K) for the TemPad terminal. Try `help` in there. That's the tour, y'all!" },
];
