import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OPENING_FADE_MS, OPENING_HOLD_MS, OPENING_SESSION_KEY } from "./media";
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

function renderAt(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <OpeningFilm />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  sessionStorage.clear();
  vi.useFakeTimers();
  setReducedMotion(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("OpeningFilm", () => {
  it("plays the wordmark once and fades itself out", () => {
    renderAt();
    expect(screen.getByTestId("opening-film")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(OPENING_HOLD_MS));
    expect(screen.getByTestId("opening-film")).toHaveClass("opacity-0");

    act(() => vi.advanceTimersByTime(OPENING_FADE_MS));
    expect(screen.queryByTestId("opening-film")).toBeNull();
  });

  it("remembers that the session has seen it, so a reload goes straight to the page", () => {
    const first = renderAt();
    act(() => vi.advanceTimersByTime(OPENING_HOLD_MS + OPENING_FADE_MS));
    first.unmount();

    expect(sessionStorage.getItem(OPENING_SESSION_KEY)).toBe("1");
    renderAt();
    expect(screen.queryByTestId("opening-film")).toBeNull();
  });

  it("leaves on Escape without waiting for the hold", () => {
    renderAt();
    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    expect(screen.getByTestId("opening-film")).toHaveClass("opacity-0");
  });

  it("leaves when the visitor clicks or taps it", () => {
    renderAt();
    fireEvent.click(screen.getByTestId("opening-film"));
    expect(screen.getByTestId("opening-film")).toHaveClass("opacity-0");
  });

  it("never renders for a visitor who prefers reduced motion", () => {
    setReducedMotion(true);
    renderAt();
    expect(screen.queryByTestId("opening-film")).toBeNull();
  });

  it("never renders on a deep link — only on a full entry to the homepage", () => {
    renderAt("/menu");
    expect(screen.queryByTestId("opening-film")).toBeNull();
  });
});
