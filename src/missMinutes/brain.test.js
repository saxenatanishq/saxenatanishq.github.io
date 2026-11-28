import { FALLBACK, GREETING, normalize, reply } from "./brain";

test("normalize lowercases, strips punctuation and keeps c++", () => {
  expect(normalize("Does he know C++?")).toEqual(["does", "he", "know", "cpp"]);
});

test("greets", () => {
  expect(reply("hey there")).toBe(GREETING);
});

test("finds a project by name or alias", () => {
  expect(reply("tell me about local inn").text).toMatch(/^Local INN/);
  expect(reply("the lidar one?").text).toMatch(/^Target-Biased/);
  expect(reply("civix").chips[0].action).toEqual({
    type: "open",
    url: "https://github.com/swrno/civix",
  });
});

test("nova shell links its public repo", () => {
  const chip = reply("tell me about nova shell").chips[0];
  expect(chip.action.url).toBe("https://github.com/saxenatanishq/nova-shell");
});

test("projects intent scrolls to the section and offers each project", () => {
  const r = reply("show me projects");
  expect(r.actions).toEqual([{ type: "go", target: "projects" }]);
  expect(r.chips.length).toBe(6);
});

test("answers tech questions from project data", () => {
  expect(reply("does he know react?").text).toMatch(/Civix/);
  expect(reply("python?").text).toMatch(/Local INN/);
});

test("contact, resume and experience", () => {
  expect(reply("how do I contact him").text).toMatch(/@gmail\.com/);
  expect(reply("cv please").actions[0].type).toBe("open");
  expect(reply("where is he interning").text).toMatch(/IMC Trading/);
});

test("falls back politely", () => {
  expect(reply("qwerty zxcv")).toBe(FALLBACK);
  expect(reply("   ")).toBe(FALLBACK);
});
