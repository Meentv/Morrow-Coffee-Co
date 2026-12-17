import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FILM } from "./media";
import { HeroFilm } from "./HeroFilm";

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

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("HeroFilm", () => {
  it("offers both encodes, muted and inline, over a poster", () => {
    setReducedMotion(false);
    const { container } = render(<HeroFilm />);

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video?.muted).toBe(true);
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("poster", FILM.hero.posterJpg);

    const sources = Array.from(container.querySelectorAll("video source")).map((source) => ({
      src: source.getAttribute("src"),
      type: source.getAttribute("type"),
    }));
    expect(sources).toEqual([
      { src: FILM.hero.webm, type: "video/webm" },
      { src: FILM.hero.mp4, type: "video/mp4" },
    ]);
  });

  it("keeps the finished-cup still underneath, so the hero is never a black box", () => {
    setReducedMotion(false);
    render(<HeroFilm />);
    expect(
      screen.getByRole("img", { name: /finishing a latte in a white cup/i }),
    ).toBeInTheDocument();
  });

  it("pauses and resumes from its control", () => {
    setReducedMotion(false);
    const { container } = render(<HeroFilm />);
    const video = container.querySelector("video") as HTMLVideoElement;
    const play = vi.spyOn(video, "play").mockResolvedValue();
    const pause = vi.spyOn(video, "pause").mockImplementation(() => {});

    // jsdom has no playback clock: `paused` is the one piece of media state it
    // does not simulate, so the test supplies it and lets the events do the rest.
    let isPaused = false;
    Object.defineProperty(video, "paused", { configurable: true, get: () => isPaused });

    fireEvent.play(video);
    fireEvent.click(screen.getByRole("button", { name: "Pause the film" }));
    expect(pause).toHaveBeenCalled();

    isPaused = true;
    fireEvent.pause(video);
    fireEvent.click(screen.getByRole("button", { name: "Play the film" }));
    expect(play).toHaveBeenCalled();
  });

  it("renders the still alone — no video, no control — under reduced motion", () => {
    setReducedMotion(true);
    const { container } = render(<HeroFilm />);

    expect(container.querySelector("video")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("img", { name: /finishing a latte/i })).toBeInTheDocument();
  });
});
