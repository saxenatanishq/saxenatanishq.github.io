import { render, screen } from "@testing-library/react";
import { readingTime, renderParagraph } from "./BlogsPage";

test("reading time rounds to minutes with a 1 minute floor", () => {
  expect(readingTime(["just a few words"])).toBe("1 min read");
  expect(readingTime([Array(600).fill("word").join(" ")])).toBe("3 min read");
});

test("[[double brackets]] render as redacted spans", () => {
  render(<p>{renderParagraph("The variant is [[Sylvie]], obviously.")}</p>);
  const span = screen.getByText("Sylvie");
  expect(span).toHaveClass("redacted");
  expect(span.parentElement).toHaveTextContent("The variant is Sylvie, obviously.");
});
