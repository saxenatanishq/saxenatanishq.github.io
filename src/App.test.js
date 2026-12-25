import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

// jsdom lacks these browser APIs used by Body/Footer/TVA.
beforeAll(() => {
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  HTMLCanvasElement.prototype.getContext = () => null;
});

test("renders the homepage sections", () => {
  render(<App />);
  ["Tanishq Saxena", "About", "Experience", "Projects", "Skills", "Contact"].forEach(
    (name) => expect(screen.getByRole("heading", { name })).toBeInTheDocument()
  );
  ["Arena", "Uluru", "Nova Shell"].forEach((name) =>
    expect(screen.getByRole("heading", { name })).toBeInTheDocument()
  );
  expect(screen.getByText(/IMC Trading · Mumbai/, { selector: ".xp-org" })).toBeInTheDocument();
});

test("the terminal is always on the home page and Ctrl+K focuses it", () => {
  Element.prototype.scrollIntoView = () => {};
  render(<App />);
  const input = screen.getByLabelText("Terminal command");
  act(() => {
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  });
  expect(document.activeElement).toBe(input);
});

test("typing a command prints its output", () => {
  render(<App />);
  const input = screen.getByLabelText("Terminal command");
  fireEvent.change(input, { target: { value: "cat about.txt" } });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(
    screen.getByText(/third-year CSE undergrad/, { selector: ".term-line" })
  ).toBeInTheDocument();
});

test("Miss Minutes hops when clicked, from the TemPad too, and has no chat", () => {
  const { container } = render(<App />);
  expect(container.querySelector(".mm-motion.is-idle")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Miss Minutes" }));
  expect(container.querySelector(".mm-motion.is-hop")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Miss Minutes: say hi" }));
  expect(container.querySelector(".mm-motion.is-walk")).toBeInTheDocument();
  expect(screen.getAllByRole("textbox")).toHaveLength(1); // only the terminal
});

test("typing 'loki' toggles Variant mode and Miss Minutes reports it", () => {
  render(<App />);
  "loki".split("").forEach((key) => fireEvent.keyDown(document.body, { key }));
  expect(document.documentElement.getAttribute("data-variant")).toBe("loki");
  expect(screen.getByText(/Nexus event detected/)).toBeInTheDocument();
  "loki".split("").forEach((key) => fireEvent.keyDown(document.body, { key }));
  expect(document.documentElement.hasAttribute("data-variant")).toBe(false);
  expect(screen.getByText(/Timeline restored/)).toBeInTheDocument();
});

test("the TemPad's Settings app switches Variant mode; the header pill switches back", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Settings: switch TVA / Variant mode" }));
  expect(document.documentElement.getAttribute("data-variant")).toBe("loki");
  fireEvent.click(screen.getByRole("button", { name: "Variant mode is on. Switch back to TVA" }));
  expect(document.documentElement.hasAttribute("data-variant")).toBe(false);
});
