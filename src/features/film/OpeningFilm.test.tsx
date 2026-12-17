import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FILM, OPENING_FADE_MS } from "./media";
import { OpeningFilm } from "./OpeningFilm";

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

beforeEach(() => {
  vi.useFakeTimers();
  setReducedMotion(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("OpeningFilm", () => {
  it("plays the whole film from one pair of encodes, with its final frame as the poster", () => {
    const { container } = render(<OpeningFilm />);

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

  it("has no play or pause control — the film simply runs", () => {
    render(<OpeningFilm />);
    expect(screen.queryByRole("button", { name: /play|pause/i })).toBeNull();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
  });

  it("fades into the page when the film ends", () => {
    const { container } = render(<OpeningFilm />);
    const video = container.querySelector("video") as HTMLVideoElement;

    act(() => {
      fireEvent.ended(video);
    });
    expect(screen.getByTestId("opening-film")).toHaveClass("opacity-0");

    act(() => vi.advanceTimersByTime(OPENING_FADE_MS));
    expect(screen.queryByTestId("opening-film")).toBeNull();
  });

  it("leaves on Escape without waiting for the film to finish", () => {
    render(<OpeningFilm />);
    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    expect(screen.getByTestId("opening-film")).toHaveClass("opacity-0");
  });

  it("leaves when the visitor clicks or taps it", () => {
    render(<OpeningFilm />);
    fireEvent.click(screen.getByTestId("opening-film"));
    expect(screen.getByTestId("opening-film")).toHaveClass("opacity-0");
  });

  it("never renders for a visitor who prefers reduced motion", () => {
    setReducedMotion(true);
    render(<OpeningFilm />);
    expect(screen.queryByTestId("opening-film")).toBeNull();
  });
});
