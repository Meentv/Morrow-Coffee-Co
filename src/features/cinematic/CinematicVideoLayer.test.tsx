import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

import { CinematicVideoLayer } from "./CinematicVideoLayer";
import type { CinematicVideoHandlers } from "./useCinematicSequence";

const handlers: CinematicVideoHandlers = {
  onCanPlay: vi.fn(),
  onLoadedMetadata: vi.fn(),
  onTimeUpdate: vi.fn(),
  onEnded: vi.fn(),
  onError: vi.fn(),
  onPlay: vi.fn(),
  onPause: vi.fn(),
};

function renderLayer(overrides: Partial<Parameters<typeof CinematicVideoLayer>[0]> = {}) {
  return render(
    <CinematicVideoLayer
      videoRef={createRef<HTMLVideoElement>()}
      mode="intro"
      motionAllowed
      ready={false}
      error={false}
      handlers={handlers}
      {...overrides}
    />,
  );
}

describe("cinematic video layer", () => {
  it("autoplays muted and inline, and offers one source per codec", () => {
    const { container } = renderLayer();

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video?.muted).toBe(true);
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("preload", "auto");
    expect(video).toHaveAttribute("poster", "/media/morrow-ritual-poster.jpg");
    expect(video).not.toHaveAttribute("controls");

    const sources = Array.from(container.querySelectorAll("video source"));
    expect(sources.map((source) => source.getAttribute("type"))).toEqual([
      "video/webm",
      "video/mp4",
    ]);
    expect(sources[0]?.getAttribute("src")).toBe("/media/morrow-ritual.webm");
    expect(sources[1]?.getAttribute("src")).toBe("/media/morrow-ritual.mp4");
  });

  it("shows the finished-cup poster and downloads no film when motion is not allowed", () => {
    const { container } = renderLayer({ motionAllowed: false });

    expect(container.querySelector("video")).toBeNull();
    const poster = container.querySelector("img");
    expect(poster).toHaveAttribute("src", "/media/morrow-ritual-poster.jpg");
    expect(poster).toHaveAttribute("alt", "");
  });

  it("hides the layer once the film is not needed on this route", () => {
    const { container } = renderLayer({ mode: "hidden" });
    expect(container.firstElementChild).toHaveClass("opacity-0");
  });
});
