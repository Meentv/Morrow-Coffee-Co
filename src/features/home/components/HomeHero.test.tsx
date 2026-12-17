import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FILM } from "@/features/film/media";
import { HomeHero } from "./HomeHero";

/** Overrides matchMedia so the component sees a chosen reduced-motion setting. */
function setReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? reduce : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

function renderHero() {
  return render(
    <MemoryRouter>
      <HomeHero />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HomeHero", () => {
  it("fills the first screen with the film, from one pair of encodes", () => {
    setReducedMotion(false);
    const { container } = renderHero();

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video?.muted).toBe(true);
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("poster", FILM.posterJpg);

    const sources = Array.from(container.querySelectorAll("video source")).map((source) => ({
      src: source.getAttribute("src"),
      type: source.getAttribute("type"),
    }));
    expect(sources).toEqual([
      { src: FILM.webm, type: "video/webm" },
      { src: FILM.mp4, type: "video/mp4" },
    ]);
  });

  it("shows the film's final frame as a still for reduced motion, with no video", () => {
    setReducedMotion(true);
    const { container } = renderHero();

    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("src", FILM.posterJpg);
  });

  it("keeps the headline and both calls to action over the film", () => {
    setReducedMotion(false);
    renderHero();

    expect(screen.getByRole("heading", { level: 1, name: /Some moments are made/i })).toBeVisible();
    expect(screen.getByRole("link", { name: /Explore the menu/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Our story/i })).toBeInTheDocument();
  });
});
