import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { CinematicIntro } from "./CinematicIntro";

function renderIntro(overrides: Partial<Parameters<typeof CinematicIntro>[0]> = {}) {
  const onSkip = vi.fn();
  const onToggle = vi.fn();
  const onPlay = vi.fn();

  const view = render(
    <CinematicIntro
      phase="brand"
      closing={false}
      paused={false}
      staticBrand={false}
      ringRef={createRef<SVGCircleElement>()}
      timeRef={createRef<HTMLSpanElement>()}
      onSkip={onSkip}
      onToggle={onToggle}
      onPlay={onPlay}
      {...overrides}
    />,
  );

  return { ...view, onSkip, onToggle, onPlay };
}

afterEach(() => {
  document.body.style.overflow = "";
});

describe("cinematic intro", () => {
  it("is a labelled dialog with a skip control available from the first frame", () => {
    renderIntro();

    expect(screen.getByRole("dialog", { name: "The Morrow coffee ritual" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Skip cinematic introduction and go to homepage" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("MORROW")).toBeInTheDocument();
  });

  it("lets Escape dismiss the entrance", () => {
    const { onSkip } = renderIntro();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it("offers pause while the film plays and play when the browser blocks it", () => {
    const { onToggle, rerender, onPlay } = renderIntro({ phase: "ritual" });
    fireEvent.click(screen.getByRole("button", { name: "Pause the coffee film" }));
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(
      <CinematicIntro
        phase="blocked"
        closing={false}
        paused
        staticBrand={false}
        ringRef={createRef<SVGCircleElement>()}
        timeRef={createRef<HTMLSpanElement>()}
        onSkip={vi.fn()}
        onToggle={vi.fn()}
        onPlay={onPlay}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Play the ritual" }));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });
});
