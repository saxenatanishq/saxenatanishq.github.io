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
  expect(screen.getByText("About", { selector: ".section-label" })).toBeInTheDocument();
  expect(screen.getByText("Projects", { selector: ".section-label" })).toBeInTheDocument();
  expect(screen.getByText("Skills", { selector: ".section-label" })).toBeInTheDocument();
});

test("the header button opens the TemPad terminal and Escape closes it", () => {
  render(<App />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  fireEvent.click(screen.getByLabelText("Open TemPad terminal"));
  expect(screen.getByRole("dialog", { name: "TemPad terminal" })).toBeInTheDocument();

  act(() => {
    fireEvent.keyDown(window, { key: "Escape" });
  });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("typing a command prints its output", () => {
  render(<App />);
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  const input = screen.getByLabelText("Terminal command");
  fireEvent.change(input, { target: { value: "cat about.txt" } });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(
    screen.getByText(/third-year CSE undergrad/, { selector: ".term-line" })
  ).toBeInTheDocument();
});

test("clicking Miss Minutes opens her chat and she answers", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Talk to Miss Minutes" }));
  const input = screen.getByRole("textbox", { name: "Ask Miss Minutes" });
  fireEvent.change(input, { target: { value: "where does he study?" } });
  fireEvent.submit(input);
  expect(
    screen.getByText(/Computer Science undergrad at IIT Kharagpur/, { selector: ".mmc-msg" })
  ).toBeInTheDocument();
});

test("typing 'loki' toggles Variant mode and Miss Minutes reports it", () => {
  render(<App />);
  "loki".split("").forEach((key) => fireEvent.keyDown(document.body, { key }));
  expect(document.documentElement.getAttribute("data-variant")).toBe("loki");
  expect(screen.getByText(/Nexus event detected/)).toBeInTheDocument();
  "loki".split("").forEach((key) => fireEvent.keyDown(document.body, { key }));
  expect(document.documentElement.hasAttribute("data-variant")).toBe(false);
});
