import { act } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { CinematicHero } from "./hero/CinematicHero";
import { dismissIntro, resetIntroStatus } from "./intro.store";

function renderHero() {
  return render(
    <MemoryRouter>
      <CinematicHero />
    </MemoryRouter>,
  );
}

beforeEach(() => resetIntroStatus());

describe("cinematic hero", () => {
  it("keeps the brief's words as real, editable HTML", () => {
    renderHero();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Some moments are made to be savoured/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Crafted with intention. Served with warmth. Welcome to MORROW."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore the menu/i })).toHaveAttribute(
      "href",
      "/menu",
    );
    expect(screen.getByRole("link", { name: /Our story/i })).toHaveAttribute("href", "#philosophy");
  });

  it("brings the copy in when the entrance releases the page", () => {
    const { container } = renderHero();
    const copy = container.querySelector("#hero-heading")?.parentElement;
    expect(copy).toHaveClass("opacity-0");

    act(() => dismissIntro());

    expect(copy).toHaveClass("opacity-100");
  });
});
