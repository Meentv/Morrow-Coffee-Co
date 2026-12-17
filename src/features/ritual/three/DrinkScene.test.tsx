import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

/**
 * Regression guard for the menu-detail crash: `useFrame` is an R3F hook and
 * only works inside the renderer's tree. The scene once called it at its own
 * top level, so every product page threw
 * "R3F: Hooks can only be used within the Canvas component!" and fell into the
 * route error boundary.
 *
 * The mock Canvas marks its subtree as inside the renderer; `useFrame` throws
 * anywhere else, exactly like the real library. jsdom has no WebGL, so the
 * real Canvas never mounts in tests — this keeps the guard meaningful.
 */

vi.mock("@react-three/fiber", async () => {
  const React = await import("react");
  let insideCanvas = false;

  return {
    Canvas: ({ children }: { children: ReactNode }) => {
      insideCanvas = true;
      return React.createElement("div", { "data-testid": "r3f-canvas" }, children);
    },
    useFrame: () => {
      if (!insideCanvas) {
        throw new Error("R3F: Hooks can only be used within the Canvas component!");
      }
    },
  };
});

vi.mock("./Studio", () => ({ Studio: () => null }));
vi.mock("./Cup", () => ({ Cup: () => null }));
vi.mock("./Liquid", () => ({ Liquid: () => null }));
vi.mock("./Steam", () => ({ Steam: () => null }));

import DrinkScene from "./DrinkScene";

describe("DrinkScene", () => {
  it("mounts the turntable inside the Canvas instead of calling useFrame outside it", () => {
    // The mock Canvas renders R3F's intrinsic <group> into the DOM, which
    // React warns about. That warning is expected; the assertion below is the
    // absence of the useFrame error.
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<DrinkScene presentation="latte" />);

    expect(screen.getByTestId("r3f-canvas")).toBeInTheDocument();
  });
});
