import { useState } from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Example components live inside the test file on purpose: they demonstrate
// testing patterns without adding source files to the template.

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Count: {count}</p>
      <button type="button" onClick={() => setCount(count + 1)}>
        Add
      </button>
    </div>
  );
}

function Greeting() {
  const [greeting, setGreeting] = useState<string | null>(null);

  const load = () => {
    // Simulates asynchronous data loading (e.g. a fetch call).
    void Promise.resolve("Hello").then(setGreeting);
  };

  return (
    <div>
      <button type="button" onClick={load}>
        Load greeting
      </button>
      {greeting !== null && <p>{greeting}</p>}
    </div>
  );
}

describe("interactive testing patterns", () => {
  it("drives state changes through real user interactions", async () => {
    const user = userEvent.setup();
    render(<Counter />);

    expect(screen.getByText("Count: 0")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("Count: 1")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("Count: 2")).toBeInTheDocument();
  });
});

describe("asynchronous testing patterns", () => {
  it("awaits rendered updates without arbitrary timing assumptions", async () => {
    const user = userEvent.setup();
    render(<Greeting />);

    expect(screen.queryByText("Hello")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Load greeting" }));

    // findBy* polls until the element appears (default timeout 1000ms) —
    // never pair user actions with fixed setTimeout delays.
    expect(await screen.findByText("Hello")).toBeInTheDocument();
  });
});
