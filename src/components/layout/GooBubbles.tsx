import { useMemo } from "react";

const BUBBLE_COUNT = 24;

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

type Bubble = {
  size: string;
  distance: string;
  position: string;
  time: string;
  delay: string;
};

function buildBubbles(count: number, seed: number): Bubble[] {
  const rand = createRandom(seed);
  return Array.from({ length: count }, (_, index) => {
    const position = ((index + 0.5) / count) * 100 + (rand() - 0.5) * 4;

    return {
      size: `${(2 + rand() * 4).toFixed(2)}rem`,
      distance: `${(6 + rand() * 4).toFixed(2)}rem`,
      position: `${position.toFixed(2)}%`,
      time: `${(2 + rand() * 2).toFixed(2)}s`,
      delay: `${(-1 * (2 + rand() * 2)).toFixed(2)}s`,
    };
  });
}

export function GooFilter() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <filter id="morrow-blob" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
            result="blob"
          />
        </filter>
      </defs>
    </svg>
  );
}

export function GooBubbles({ paused = false }: { paused?: boolean }) {
  const bubbles = useMemo(() => buildBubbles(BUBBLE_COUNT, 7), []);

  return (
    <div className="goo-bubbles" aria-hidden="true">
      {bubbles.map((bubble, index) => (
        <span
          key={index}
          className="morrow-bubble"
          style={
            {
              "--bubble-size": bubble.size,
              "--bubble-distance": bubble.distance,
              "--bubble-position": bubble.position,
              "--bubble-time": bubble.time,
              "--bubble-delay": bubble.delay,
              left: bubble.position,
              width: bubble.size,
              height: bubble.size,
              borderRadius: "100%",
              position: "absolute",
              background: "var(--goo-color, var(--color-espresso-deep))",
              transform: "translate(-50%, 100%)",
              animation: `morrow-bubble-size ${bubble.time} ease-in infinite ${bubble.delay}, morrow-bubble-move ${bubble.time} ease-in infinite ${bubble.delay}`,
              animationPlayState: paused ? "paused" : undefined,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
