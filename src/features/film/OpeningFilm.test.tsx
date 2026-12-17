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
  it("plays the film from its start, with no poster and no playback control", () => {
    const { container } = render(<OpeningFilm />);

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video?.muted).toBe(true);
    expect(video).toHaveAttribute("playsinline");
    // The poster is the finished cup — the title card must never flash it.
    expect(video).not.toHaveAttribute("poster");

    const sources = Array.from(container.querySelectorAll("video source")).map((source) => ({
      src: source.getAttribute("src"),
      type: source.getAttribute("type"),
    }));
    expect(sources).toEqual([
      { src: FILM.webm, type: "video/webm" },
      { src: FILM.mp4, type: "video/mp4" },
    ]);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("ends the title card where the hero picks the film up, then fades away", () => {
    const { container } = render(<OpeningFilm />);
    const video = container.querySelector("video") as HTMLVideoElement;

    Object.defineProperty(video, "currentTime", { value: FILM.heroStartAt, writable: true });
    act(() => {
      fireEvent(video, new Event("timeupdate"));
    });
    expect(screen.getByTestId("opening-film")).toHaveClass("opacity-0");

    act(() => vi.advanceTimersByTime(OPENING_FADE_MS));
    expect(screen.queryByTestId("opening-film")).toBeNull();
  });

  it("leaves on Escape or a click without waiting for the card", () => {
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
