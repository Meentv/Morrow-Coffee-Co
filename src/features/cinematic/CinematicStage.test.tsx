import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { CinematicStage } from "./CinematicStage";
import { resetIntroStatus } from "./intro.store";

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
  resetIntroStatus();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.style.overflow = "";
});

describe("cinematic stage with reduced motion", () => {
  it("shows the still brand card, downloads no film, and releases the page", () => {
    setReducedMotion(true);
    const { container } = render(
      <MemoryRouter>
        <CinematicStage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("dialog", { name: "The Morrow coffee ritual" })).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "/media/morrow-ritual-poster.jpg",
    );

    act(() => {
      vi.advanceTimersByTime(2_100);
    });

    expect(screen.queryByRole("dialog", { name: "The Morrow coffee ritual" })).toBeNull();
  });

  it("falls back to a play button when autoplay is refused", async () => {
    setReducedMotion(false);
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(
      new DOMException("blocked", "NotAllowedError"),
    );

    const { container } = render(
      <MemoryRouter>
        <CinematicStage />
      </MemoryRouter>,
    );

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    act(() => {
      fireEvent.canPlay(video!);
    });

    await act(async () => {
      vi.advanceTimersByTime(1_800);
      await Promise.resolve();
    });

    expect(screen.getByRole("button", { name: "Play the ritual" })).toBeInTheDocument();
  });

  it("releases the page with the poster when the film fails", async () => {
    setReducedMotion(false);
    const { container } = render(
      <MemoryRouter>
        <CinematicStage />
      </MemoryRouter>,
    );

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    act(() => {
      fireEvent.error(video!);
    });
    await act(async () => {
      vi.advanceTimersByTime(800);
    });

    expect(screen.queryByRole("dialog", { name: "The Morrow coffee ritual" })).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "/media/morrow-ritual-poster.jpg",
    );
  });
});
