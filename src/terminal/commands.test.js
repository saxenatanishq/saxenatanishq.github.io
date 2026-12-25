import { complete, run, slugify, tokenize } from "./commands";

test("tokenize splits on any whitespace", () => {
  expect(tokenize("  cd   projects ")).toEqual(["cd", "projects"]);
  expect(tokenize("   ")).toEqual([]);
});

test("slugify keeps the part before ':' or '('", () => {
  expect(slugify("Local INN: Localization using Invertible Neural Networks")).toBe("local-inn");
  expect(slugify("Civix (Smart India Hackathon)")).toBe("civix");
});

test("cd emits navigation effects", () => {
  expect(run("cd projects").effects).toEqual([{ type: "go", target: "projects" }]);
  expect(run("cd ~").effects).toEqual([{ type: "go", target: "home" }]);
  expect(run("cd nowhere").out[0].tone).toBe("err");
});

test("open opens a project's repo by alias or number", () => {
  expect(run("open nova").effects[0]).toEqual({
    type: "open",
    url: "https://github.com/saxenatanishq/nova-shell",
  });
  expect(run("open 3").effects[0].type).toBe("open");
  // No public source yet: refuses instead of opening an empty URL.
  expect(run("open arena").effects).toEqual([]);
  expect(run("open arena").out[0].tone).toBe("err");
});

test("theme validates its argument", () => {
  expect(run("theme dark").effects).toEqual([{ type: "theme", value: "dark" }]);
  expect(run("theme purple").out[0].tone).toBe("err");
  expect(run("theme", { history: [], theme: "light" }).out[0]).toMatch(/light/);
});

test("unknown commands suggest a close match", () => {
  expect(run("hlep").out[0].text).toMatch(/did you mean `help`/);
});

test("TAB completes commands and arguments", () => {
  expect(complete("he")).toEqual({ value: "help ", options: [] });
  expect(complete("cd pro")).toEqual({ value: "cd projects ", options: [] });
  // Ambiguous: c → cat / cd / cf / clear; nothing to extend, so list them.
  const c = complete("c");
  expect(c.value).toBe("c");
  expect(c.options).toEqual(expect.arrayContaining(["cat", "cd", "cf", "clear"]));
  // Longest-common-prefix fill: "cat " → about.txt / contact.txt / skills.txt / resume.pdf
  expect(complete("cat a")).toEqual({ value: "cat about.txt ", options: [] });
});

test("hidden lore commands work but stay out of completion", () => {
  expect(run("sudo make me a sandwich").out[0].text).toMatch(/He Who Remains/);
  expect(complete("sud").options).toEqual([]);
});

test("narrow terminals get compact listings", () => {
  const narrow = run("projects", { cols: 40 }).out;
  expect(narrow.every((l) => !/Dec 2025/.test(l.text))).toBe(true);
  expect(run("projects", { cols: 90 }).out[3].text).toMatch(/Dec 2025/);
  expect(run("neofetch", { cols: 40 }).out[0]).toBe("variant   TSQ1130");
});

test("theme variant / tva toggle the easter-egg accent", () => {
  expect(run("theme variant").effects).toEqual([{ type: "variant", on: true }]);
  expect(run("theme tva").effects).toEqual([{ type: "variant", on: false }]);
  expect(complete("theme v")).toEqual({ value: "theme variant ", options: [] });
});

test("cat experience.txt lists roles with dates, upcoming marked", () => {
  const text = run("cat experience.txt").out.map((l) => (typeof l === "string" ? l : l.text)).join("\n");
  expect(text).toMatch(/IMC Trading/);
  expect(text).toMatch(/May 2027 – Jul 2027 {2}\(upcoming\)/);
  expect(run("cd experience").effects).toEqual([{ type: "go", target: "experience" }]);
});
