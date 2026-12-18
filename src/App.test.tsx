import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { App } from "@/App";

describe("App", () => {
  it("renders the starter heading", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Your application starts here.",
      }),
    ).toBeInTheDocument();
  });

  it("renders the replacement instructions with the file to edit", () => {
    render(<App />);

    // The sentence is split by an inline <code> element, so Testing Library
    // matches the paragraph through its concatenated, normalized text nodes.
    const paragraph = screen.getByText("Replace to build your app.");
    expect(paragraph.textContent).toBe("Replace src/App.tsx to build your app.");

    // The file name is emphasized as inline code.
    expect(screen.getByText("src/App.tsx").tagName).toBe("CODE");
  });
});
