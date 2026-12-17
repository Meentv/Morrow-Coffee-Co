import { Suspense, lazy, useEffect, useRef, useState } from "react";

import { ProductImage } from "@/features/menu/components/ProductImage";
import type { DrinkPresentation } from "@/features/menu/types";
import { cn } from "@/lib/utils";
import { shouldSkipHeavyMedia } from "@/lib/media";
import { supportsWebGL } from "../useWebGL";

/**
 * The3D drink preview used by the customiser, product pages and the closing
 * chapter of the homepage.
 *
 * Layering, in order:
 *  1. the product photograph — always present, so there is a complete image
 *     even before the chunk arrives, while WebGL is unavailable, or if the
 *     context is ever lost;
 *  2. the live canvas on top, fading in once ready.
 *
 * The photograph beneath is not a lie and the canvas is not a guarantee —
 * each is what it is, and the composition reads correctly either way.
 */

const DrinkScene = lazy(() => import("../three/DrinkScene"));

export function DrinkPreview({
  presentation,
  fallback,
  className,
  /** Turntable off for reduced-motion visitors — the shot stays still. */
  reducedMotion = false,
  /** Skip the in-view gate when the preview is small and always visible. */
  eager = false,
}: {
  presentation: Exclude<DrinkPresentation, "none">;
  fallback: { src: string; alt: string; width: number; height: number };
  className?: string;
  reducedMotion?: boolean;
  eager?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  // No IntersectionObserver (very old browser) counts as "already visible" —
  // decided at init rather than in an effect so there is no extra render.
  const [inView, setInView] = useState(() => eager || typeof IntersectionObserver === "undefined");
  // Capability is decided once, at mount: a browser that can't do WebGL never
  // gets the canvas, and one that can never loses it mid-session.
  const [show3d] = useState(() => supportsWebGL() && !shouldSkipHeavyMedia());

  useEffect(() => {
    if (eager || inView) return;
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [eager, inView]);

  return (
    <div
      ref={containerRef}
      className={cn("relative isolate overflow-hidden bg-espresso-deep", className)}
      data-presentation={presentation}
    >
      <ProductImage
        src={fallback.src}
        alt={fallback.alt}
        width={fallback.width}
        height={fallback.height}
        className="absolute inset-0 h-full w-full"
        sizes="(max-width: 900px) 92vw, 46vw"
        priority={eager}
      />

      {show3d && inView ? (
        <div aria-hidden="true" className="ritual-canvas-in absolute inset-0">
          <Suspense fallback={null}>
            <DrinkScene presentation={presentation} reducedMotion={reducedMotion} />
          </Suspense>
        </div>
      ) : null}
    </div>
  );
}
